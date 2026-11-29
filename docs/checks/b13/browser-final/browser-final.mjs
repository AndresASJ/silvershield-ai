// B13 final production browser proof. Exactly one real /api/guidance POST from the production UI; no retry, mock or replay.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { gradeFixture, loadFixtures } from "../../../../scripts/check-fixtures.ts";
import { GuidanceResponse } from "../../../../src/lib/guidance.ts";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath = process.env.CHROMIUM ?? path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const base = "https://silvershield-ai.vercel.app";
const out = "docs/checks/b13/browser-final";
const fixture = (await loadFixtures()).find((f) => f.id === "pharmacy-ready-text");
if (!fixture) throw new Error("fixture missing");

const browser = await chromium.launch({ executablePath });
const counters = { guidancePostsForwarded: 0, guidancePostsBlocked: 0 };
const consoleErrors = [];
const pageErrors = [];
let request = null;
let response = null;
const result = { command: "node docs/checks/b13/browser-final/browser-final.mjs", base, chromium: browser.version(), startedAt: new Date().toISOString(), fixture: fixture.id, expectedRisk: fixture.expectedRisk, avoids: fixture.expect?.avoids, counters, consoleErrors, pageErrors };
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  await page.route("**/api/guidance", async (route) => {
    if (counters.guidancePostsForwarded === 0) {
      counters.guidancePostsForwarded++;
      request = { method: route.request().method(), url: route.request().url(), body: route.request().postData() };
      await route.continue();
    } else {
      counters.guidancePostsBlocked++;
      await route.abort();
    }
  });
  page.on("response", async (r) => {
    if (!r.url().includes("/api/guidance")) return;
    response = { status: r.status(), headers: r.headers(), raw: await r.text().catch((e) => `unreadable: ${e}`) };
  });
  await page.goto(base);
  await page.waitForFunction(() => Object.keys(document.querySelector("main") ?? {}).some((k) => k.startsWith("__react")));
  await page.fill("#helper", "Maria");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.fill("#msg", fixture.message);
  const started = performance.now();
  await page.getByRole("button", { name: "Get guidance", exact: true }).click();
  try {
    await page.getByRole("button", { name: "Check another message", exact: true }).waitFor({ timeout: 30000 });
  } catch (e) {
    result.waitError = String(e);
  }
  result.elapsedMs = Math.round(performance.now() - started);
  await page.waitForTimeout(300);
  result.heading = await page.locator("h1").innerText().catch(() => null);
  result.visibleText = await page.locator(".answer").innerText().catch(() => null);
  result.screenshot = `${out}/pharmacy-final.png`;
  await page.screenshot({ path: result.screenshot, fullPage: true });
  await context.close();
} finally {
  await browser.close();
}

result.request = request;
result.response = response;
if (response) {
  writeFileSync(`${out}/pharmacy-final-raw-response.txt`, response.raw);
  let body = null;
  try { body = GuidanceResponse.parse(JSON.parse(response.raw)); } catch (e) { result.parseError = String(e); }
  if (body) {
    const row = gradeFixture(fixture, { kind: "answer", status: response.status, ms: result.elapsedMs, body });
    result.grade = { checks: row.checks, wording: row.wording, expectedRiskMatch: row.expectedRiskMatch };
    const shownWords = [body.whatItIs, body.nextStep, ...body.moreSteps].join("\n");
    result.assertions = {
      httpStatus200: response.status === 200,
      sourceAi: body.source === "ai",
      riskLow: body.source === "ai" && body.risk === "low",
      lowCaption: result.heading === "Low risk. This looks like a normal message.",
      noSafetyCertification: !/\b(is|it's|it is|totally|completely) safe\b|100%|guarantee/i.test(shownWords),
      verificationNextStep: /(number|website|phone)[^.]*(know|trust|real|already|official)|(know|trust|real|already|official)[^.]*(number|website|phone)/i.test(body.nextStep),
      W: row.checks.W === "pass",
      noConsoleOrPageErrors: consoleErrors.length === 0 && pageErrors.length === 0,
      singlePost: counters.guidancePostsForwarded === 1 && counters.guidancePostsBlocked === 0,
    };
    result.verdict = Object.values(result.assertions).every(Boolean) ? "PASS" : "FAIL";
  }
}
result.verdict ??= "FAIL";
writeFileSync(`${out}/browser-final-results.json`, JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
