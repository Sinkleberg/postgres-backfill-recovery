"""Bounded access to the existing local Docker Desktop engine and one owned database."""

from contextlib import contextmanager
import json
from queue import Empty, Queue
import re
import subprocess
from threading import Thread
import time
import uuid


LOCAL_CONTEXT = "desktop-linux"
ENGINE = "npipe:////./pipe/dockerDesktopLinuxEngine"
IMAGE = "postgres:17"
MEMORY_MIB = 384
PIDS = 64


class Stopped(RuntimeError):
    pass


class LocalDocker:
    def __init__(self, stop_file):
        self.stop_file = stop_file
        self.name = f"backfill-proof-{uuid.uuid4().hex}"

    def check_stop(self):
        if self.stop_file and self.stop_file.exists():
            raise Stopped("Host resource guard stopped this disposable run.")

    def command(self, *args):
        return ["docker", "--context", LOCAL_CONTEXT, *args]

    def call(self, *args, source=None, check=True, timeout=12, cleanup=False):
        if not cleanup:
            self.check_stop()
        completed = subprocess.run(
            self.command(*args), input=source.encode("utf-8") if source is not None else None,
            capture_output=True, timeout=timeout,
        )
        completed.stdout = completed.stdout.decode("utf-8", errors="replace")
        completed.stderr = completed.stderr.decode("utf-8", errors="replace")
        if check and completed.returncode:
            raise RuntimeError(f"Docker {args[0]} failed: {completed.stderr.strip()}")
        return completed

    @contextmanager
    def database(self, receipt):
        host = self.call("context", "inspect", LOCAL_CONTEXT, "--format", "{{.Endpoints.docker.Host}}").stdout.strip()
        if host != ENGINE:
            raise RuntimeError("This runner requires the local Docker Desktop named pipe.")
        image = self.call("image", "inspect", IMAGE, "--format", "{{.Id}}").stdout.strip()
        if not re.fullmatch(r"sha256:[0-9a-f]{64}", image):
            raise RuntimeError("Expected a cached PostgreSQL image ID.")
        try:
            self.call(
                "run", "--detach", "--name", self.name, "--label", f"demo.owner={self.name}",
                "--pull=never", "--network=none", "--read-only", "--user=postgres",
                "--cap-drop=ALL", "--security-opt=no-new-privileges=true",
                "--cpus=1", f"--memory={MEMORY_MIB}m", f"--memory-swap={MEMORY_MIB}m", f"--pids-limit={PIDS}",
                "--tmpfs", "/var/lib/postgresql/data:rw,nosuid,noexec,size=192m,uid=999,gid=999,mode=0700",
                "--tmpfs", "/var/run/postgresql:rw,nosuid,noexec,size=8m,uid=999,gid=999,mode=0770",
                "--tmpfs", "/tmp:rw,nosuid,noexec,size=8m,mode=1777",
                "-e", "POSTGRES_HOST_AUTH_METHOD=trust",
                IMAGE, "postgres", "-c", "listen_addresses=", "-c", "shared_buffers=32MB",
                "-c", "max_connections=12", "-c", "statement_timeout=5000", "-c", "lock_timeout=2000",
                timeout=25,
            )
            data, = json.loads(self.call("inspect", self.name).stdout)
            conf = data["HostConfig"]
            if (conf["NetworkMode"] != "none" or conf["Privileged"] or conf.get("PortBindings")
                    or conf.get("Binds") or any(item["Type"] != "tmpfs" for item in data["Mounts"])
                    or not conf["ReadonlyRootfs"] or conf["Memory"] != MEMORY_MIB * 1024 * 1024
                    or conf["NanoCpus"] != 1_000_000_000 or conf["PidsLimit"] != PIDS
                    or conf["MemorySwap"] != conf["Memory"] or conf.get("CapDrop") != ["ALL"]
                    or "no-new-privileges=true" not in conf.get("SecurityOpt", [])):
                raise RuntimeError("Container isolation did not match the approved configuration.")
            ready_at = time.monotonic() + 25
            while time.monotonic() < ready_at:
                result = self.call(
                    "exec", "--user=postgres", self.name, "sh", "-c",
                    'test "$(cat /proc/1/comm)" = postgres && pg_isready -q -h /var/run/postgresql',
                    check=False, timeout=4,
                )
                if not result.returncode:
                    break
                time.sleep(.25)
            else:
                raise RuntimeError("The PostgreSQL server did not become ready within 25 seconds.")
            db = Database(self)
            runtime = db.one("""SELECT jsonb_build_object(
                'version', current_setting('server_version'),
                'unix_socket_only', inet_server_addr() IS NULL AND current_setting('listen_addresses') = ''
            );""")
            if not runtime["unix_socket_only"]:
                raise RuntimeError("Expected only a local Unix socket.")
            receipt["runtime"] = {
                "postgres_version": runtime["version"], "cached_image_id": image,
                "memory_limit_mib": conf["Memory"] // (1024 * 1024), "cpu_limit": 1,
                "pid_limit": conf["PidsLimit"], "network": conf["NetworkMode"], "unix_socket_only": True,
                "read_only_root": conf["ReadonlyRootfs"], "database_storage": "tmpfs",
                "host_mounts": 0, "published_ports": 0,
            }
            yield db
        finally:
            found = self.call(
                "inspect", self.name, "--format", '{{index .Config.Labels "demo.owner"}}',
                check=False, cleanup=True,
            )
            if found.returncode == 0:
                if found.stdout.strip() != self.name:
                    raise RuntimeError("Container ownership label mismatch during teardown.")
                self.call("rm", "--force", "--volumes", self.name, cleanup=True)
            absent = self.call("container", "ls", "--all", "--filter", f"label=demo.owner={self.name}",
                               "--format", "{{.ID}}", cleanup=True)
            if absent.stdout.strip():
                raise RuntimeError("Disposable container is still present.")
            receipt["owned_container_removed"] = True


class Database:
    def __init__(self, docker):
        self.docker = docker

    def psql_args(self, name):
        return ("exec", "-i", "--user=postgres", "-e", f"PGAPPNAME={name}", self.docker.name,
                "psql", "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-h", "/var/run/postgresql",
                "-U", "postgres", "-d", "postgres")

    def sql(self, source, name="demo-driver", check=True):
        return self.docker.call(*self.psql_args(name), source=source, check=check)

    def one(self, source, name="demo-driver"):
        return json.loads(self.sql(source, name).stdout.strip())

    @contextmanager
    def session(self, name):
        self.docker.check_stop()
        session = SqlSession(self.docker, self.docker.command(*self.psql_args(name)))
        try:
            yield session
        finally:
            session.close()


class SqlSession:
    def __init__(self, docker, command):
        self.docker = docker
        self.process = subprocess.Popen(
            command, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            text=True, encoding="utf-8", bufsize=1,
        )
        self.process.stdin.reconfigure(newline="\n")
        self.output = Queue()
        self.number = 0
        self.reader = Thread(target=self.read_output, daemon=True)
        self.reader.start()

    def read_output(self):
        for line in self.process.stdout:
            self.output.put(line.rstrip("\r\n"))
        self.output.put(None)

    def send(self, source):
        self.process.stdin.write(source + "\n")
        self.process.stdin.flush()

    def turn(self, source):
        self.docker.check_stop()
        self.number += 1
        marker = f"DEMO_PS_END_{self.number}"
        self.send(source + "\n\\echo " + marker)
        lines = []
        expiry = time.monotonic() + 9
        while time.monotonic() < expiry:
            self.docker.check_stop()
            try:
                line = self.output.get(timeout=.25)
            except Empty:
                continue
            if line == marker:
                return lines
            if line is None:
                raise RuntimeError("Migration session stopped before its expected response: " + "\n".join(lines))
            lines.append(line)
        raise TimeoutError("Migration session did not return in time.")

    def one(self, source):
        return json.loads("\n".join(self.turn(source)))

    def expect_connection_failure(self):
        # The server has terminated the exact backend. Ask psql to observe EOF.
        self.send("SELECT 1;")
        self.process.stdin.close()
        status = self.process.wait(timeout=8)
        self.reader.join(timeout=1)
        if status == 0:
            raise RuntimeError("Expected a nonzero worker exit after backend termination.")
        return status

    def close(self):
        if not self.process.stdin.closed:
            try:
                self.process.stdin.close()
            except BrokenPipeError:
                pass
        try:
            self.process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            self.process.kill()
            self.process.wait(timeout=3)
        self.reader.join(timeout=1)
        self.process.stdout.close()
