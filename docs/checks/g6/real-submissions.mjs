// G6 (B14) real production submissions from the browser UI, after the single full fixture run.
// One real POST /api/guidance per case, run in order, no retry, mock or replay.
// The raw response is read from the same browser POST; no second API request is made.
// Adapted from docs/checks/b13/browser-final/browser-final.mjs (left unchanged).
// The planned medium case (new-number-text) is not sent: that id fell back with a Gemini 503
// in the g6-production full run, and the B14 rules stop spending calls on a failed case.
//
//   node docs/checks/g6/real-submissions.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { gradeFixture, loadFixtures } from "../../../scripts/check-fixtures.ts";
import { GuidanceResponse } from "../../../src/lib/guidance.ts";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath = process.env.CHROMIUM ?? path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const base = "https://silvershield-ai.vercel.app";
const out = "docs/checks/g6/real";
mkdirSync(out, { recursive: true });

const HEADINGS = {
  high: "High risk. This is very likely a scam.",
  medium: "Medium risk. Be careful with this one.",
  low: "Low risk. This looks like a normal message.",
};
const CASES = [
  { id: "grandparent-call-described", target: "high" },
  { id: "pharmacy-ready-text", target: "low" },
];
const all = await loadFixtures();
const browser = await chromium.launch({ executablePath });
const summary = { command: "node docs/checks/g6/real-submissions.mjs", base, chromium: browser.version(), startedAt: new Date().toISOString(), totals: { guidancePostsForwarded: 0, guidancePostsBlocked: 0 }, cases: [] };

try {
  for (const c of CASES) {
    const fixture = all.find((f) => f.id === c.id);
    if (!fixture) throw new Error(`fixture ${c.id} missing`);
    const counters = { guidancePostsForwarded: 0, guidancePostsBlocked: 0 };
    const consoleErrors = [];
    const pageErrors = [];
    let request = null;
    let response = null;
    const result = { id: c.id, target: c.target, expectedRisk: fixture.expectedRisk, startedAt: new Date().toISOString(), counters, consoleErrors, pageErrors };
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
    const responseRead = new Promise((resolve) => {
      page.on("response", async (r) => {
        if (!r.url().includes("/api/guidance")) return;
        response = { status: r.status(), headers: r.headers(), raw: await r.text().catch((e) => `unreadable: ${e}`) };
        resolve();
      });
    });
    try {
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
      await Promise.race([responseRead, page.waitForTimeout(2000)]);
      await page.waitForTimeout(300);
      result.heading = await page.locator("h1").innerText().catch(() => null);
      result.visibleText = await page.locator(".answer").innerText().catch(() => null);
      result.screenshot = `${out}/${c.id}.png`;
      await page.screenshot({ path: result.screenshot, fullPage: true });
    } finally {
      await context.close();
    }
    result.request = request;
    result.response = response;
    if (response) {
      writeFileSync(`${out}/${c.id}-raw-response.txt`, response.raw);
      let body = null;
      try { body = GuidanceResponse.parse(JSON.parse(response.raw)); } catch (e) { result.parseError = String(e); }
      if (body) {
        const row = gradeFixture(fixture, { kind: "answer", status: response.status, ms: result.elapsedMs, body });
        result.source = body.source;
        result.risk = body.source === "ai" ? body.risk : null;
        result.reason = body.source === "fallback" ? body.reason : null;
        result.grade = { checks: row.checks, wording: row.wording, expectedRiskMatch: row.expectedRiskMatch };
        result.assertions = {
          httpStatus200: response.status === 200,
          sourceAi: body.source === "ai",
          riskIsTarget: body.source === "ai" && body.risk === c.target,
          expectedRiskMatch: row.expectedRiskMatch === true,
          headingMatchesTarget: result.heading === HEADINGS[c.target],
          allGradeChecksPass: Object.values(row.checks).every((v) => v === "pass"),
          closingLineShown: (result.visibleText ?? "").includes("You did the right thing by checking."),
          noConsoleOrPageErrors: consoleErrors.length === 0 && pageErrors.length === 0,
          singlePost: counters.guidancePostsForwarded === 1 && counters.guidancePostsBlocked === 0,
        };
        result.verdict = Object.values(result.assertions).every(Boolean) ? "PASS" : "FAIL";
      }
    }
    result.verdict ??= "FAIL";
    summary.totals.guidancePostsForwarded += counters.guidancePostsForwarded;
    summary.totals.guidancePostsBlocked += counters.guidancePostsBlocked;
    summary.cases.push(result);
    writeFileSync(`${out}/results.json`, JSON.stringify(summary, null, 2) + "\n");
    console.log(`${result.verdict} ${c.id} source=${result.source} risk=${result.risk} reason=${result.reason} ${result.elapsedMs}ms`);
  }
} finally {
  await browser.close();
}
summary.finishedAt = new Date().toISOString();
writeFileSync(`${out}/results.json`, JSON.stringify(summary, null, 2) + "\n");
process.exit(summary.cases.every((c) => c.verdict === "PASS") ? 0 : 1);
