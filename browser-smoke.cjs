"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const modules = process.env.BACKFILL_NODE_MODULES ?? path.join(
  process.env.USERPROFILE, ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules",
);
const executablePath = process.env.BACKFILL_CHROMIUM ?? path.join(
  process.env.LOCALAPPDATA, "ms-playwright", "chromium_headless_shell-1259", "chrome-headless-shell-win64", "chrome-headless-shell.exe",
);
const { chromium } = require(path.join(modules, "playwright"));
const evidence = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, "evidence");
const pageURL = pathToFileURL(path.join(__dirname, "index.html")).href;
const checks = [];
const errors = [];
const external = new Set();

function check(name, actual, expected) {
  assert.deepEqual(actual, expected, name);
  checks.push(name);
}

async function getPage(browser, size) {
  const context = await browser.newContext({
    viewport: size, deviceScaleFactor: 2, offline: true, isMobile: size.width < 600, hasTouch: size.width < 600,
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (["warning", "error"].includes(message.type())) errors.push(message.text());
  });
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol !== "file:") external.add(url.protocol);
  });
  await page.goto(pageURL, { waitUntil: "load" });
  return { context, page, dimensions: await page.evaluate(() => ({
    width: innerWidth, height: innerHeight, contentWidth: document.documentElement.scrollWidth,
    metricColumns: getComputedStyle(document.querySelector(".metrics")).gridTemplateColumns.split(" ").length,
  })) };
}

async function run() {
  fs.mkdirSync(evidence, { recursive: true });
  const browser = await chromium.launch({
    headless: true, executablePath,
    args: ["--disable-gpu", "--disable-background-networking", "--disable-component-update", "--no-pings"],
  });
  try {
    const desktop = await getPage(browser, { width: 1440, height: 900 });
    const page = desktop.page;
    check("desktop layout", desktop.dimensions, { width: 1440, height: 900, contentWidth: 1440, metricColumns: 4 });
    check("title", await page.getByRole("heading", { level: 1 }).textContent(), "Backfill recovery");
    check("verified status", await page.locator("#status").textContent(), "Verified recovery");
    check("real receipt KPIs", await page.locator(".metric-value").allTextContents(), ["25 / 25", "$10,045.23", "2", "0"]);
    check("visible fictional label", await page.getByText("Fictional wholesale data").isVisible(), true);
    check("five timeline steps", await page.locator(".step").count(), 5);
    check("default rollback stage marked", await page.locator(".step[aria-pressed=true] .step-title").textContent(), "Migration updates rolled back");
    check("rollback detail explains 3 app-owned amounts", (await page.locator("#step-detail").textContent()).includes("All 3 app-owned amounts"), true);
    check("same-total control names both keys", (await page.locator(".control[data-tone=amber] code").textContent())
      .includes("0001/000101  ·  0001/000103"), true);
    check("structured evidence available offline", await page.getByRole("link", { name: "Read full evidence" }).getAttribute("href"), "evidence/result.json");
    await page.screenshot({ path: path.join(evidence, "recovery.png"), scale: "device", animations: "disabled" });

    const fault = page.getByRole("button", { name: /In-flight session stopped/ });
    await fault.focus();
    await page.keyboard.press("Enter");
    check("keyboard timeline selection", await fault.getAttribute("aria-pressed"), "true");
    check("lost checkpoint detail", (await page.locator("#step-detail").textContent()).includes("durable checkpoint remained 6"), true);
    await page.getByRole("button", { name: /Backfill replayed/ }).click();
    check("replay shows zero extra writes", (await page.locator("#step-detail").textContent()).includes("0 extra writes"), true);
    await desktop.context.close();

    const mobile = await getPage(browser, { width: 390, height: 844 });
    check("mobile layout without horizontal overflow", mobile.dimensions, { width: 390, height: 844, contentWidth: 390, metricColumns: 2 });
    await mobile.page.getByRole("button", { name: /Migration resumed/ }).tap();
    check("mobile timeline details", (await mobile.page.locator("#step-detail").textContent()).includes("3 remaining batches"), true);
    await mobile.context.close();

    check("no requests outside local files", [...external], []);
    check("no browser warnings or errors", errors, []);
    fs.writeFileSync(path.join(evidence, "browser-smoke.json"), JSON.stringify({
      browser: "Chromium " + browser.version(), runtime: process.version, context: "file:// offline --disable-gpu",
      desktop: desktop.dimensions, mobile: mobile.dimensions, checks,
    }, null, 2) + "\n");
    console.log(checks.length + " browser checks passed");
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
