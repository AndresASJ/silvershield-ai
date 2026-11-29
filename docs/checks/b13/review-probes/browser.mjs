// B13 targeted production UI probes. Every guidance request is intercepted locally.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath = process.env.CHROMIUM ?? path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const base = "https://silvershield-ai.vercel.app";
const out = "docs/checks/b13/review-probes";
const low = JSON.parse(readFileSync(`${out}/low-backend.json`, "utf8"));
const browser = await chromium.launch({ executablePath });
const checks = [];
const counters = { locallyFulfilled: 0, locallyStalled: 0, productionApiRequests: 0, freshGeminiCalls: 0 };
try {
  for (const mode of ["saved-low-current-backend", "client-timeout"]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.route("**/api/guidance", async (route) => {
      if (mode === "saved-low-current-backend") {
        counters.locallyFulfilled++;
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(low) });
      } else {
        counters.locallyStalled++;
        // Never forward it. The app's unmodified AbortSignal.timeout must end the wait.
        await new Promise(() => {});
      }
    });
    await page.goto(base);
    await page.waitForFunction(() => Object.keys(document.querySelector("main") ?? {}).some((k) => k.startsWith("__react")));
    await page.fill("#helper", "Maria");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.fill("#msg", "Your prescription is ready for pickup. Bring your insurance card.");
    const started = performance.now();
    await page.getByRole("button", { name: "Get guidance", exact: true }).click();
    await page.getByRole("button", { name: "Check another message", exact: true }).waitFor({ timeout: 25000 });
    const elapsedMs = Math.round(performance.now() - started);
    const heading = await page.locator("h1").innerText();
    const text = await page.locator(".answer").innerText();
    const screenshot = `${out}/${mode}.png`;
    await page.screenshot({ path: screenshot, fullPage: true });
    if (mode === "saved-low-current-backend") {
      assert.equal(heading, "Low risk. This looks like a normal message.");
      assert.ok(text.includes("The main sign that it is safe"));
    } else {
      assert.equal(heading, "We couldn't check this message just now.");
      assert.ok(!/\b(high|medium|low) risk\b/i.test(text));
      assert.ok(text.includes("877-908-3360"));
      assert.ok(text.includes("Show the message to Maria"));
      assert.ok(elapsedMs >= 14000 && elapsedMs < 22000);
      assert.equal(await page.locator("h1").evaluate((e) => e === document.activeElement), true);
    }
    assert.deepEqual(errors, []);
    checks.push({ mode, heading, elapsedMs, text, screenshot, errors });
    await context.close();
  }
  const result = { command: "node docs/checks/b13/review-probes/browser.mjs", base, mode: "current production page, browser-intercepted guidance only", chromium: browser.version(), counters, checks };
  writeFileSync(`${out}/browser-results.json`, JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
