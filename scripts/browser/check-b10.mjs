// B10 checks (docs/plan.md, B10 Verification): the edge rate limit on POST /api/guidance.
//
//   node scripts/browser/check-b10.mjs <url> <outDir> burst
//   node scripts/browser/check-b10.mjs <url> <outDir> after
//
// burst (0 Gemini calls when the limit works): 31 POSTs with an empty message, then a real browser
// submit, then three POSTs carrying the test header (timeout, empty, bogus). Every request after the
// 30th must get the edge's 429. The header requests also send an empty message, so a request that
// slipped past the edge would get the function's 400 and still cost no Gemini call.
// The browser step runs only if request 31 got 429; otherwise it would reach Gemini.
//
// after (1 Gemini call): one normal browser submit once the window has passed.
//
// Env: PLAYWRIGHT_CORE, CHROMIUM as in check-b9.mjs.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const [base, outDir, phase] = process.argv.slice(2);
if (!base || !outDir || !["burst", "after"].includes(phase)) {
  console.error("usage: check-b10.mjs <url> <outDir> burst|after");
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath =
  process.env.CHROMIUM ??
  path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const here = path.dirname(new URL(import.meta.url).pathname);
const fixtures = JSON.parse(readFileSync(path.join(here, "../../fixtures/messages.json"), "utf8")).messages;
const messageOf = (id) => fixtures.find((f) => f.id === id).message;
const endpoint = new URL("/api/guidance", base).href;
const FALLBACK_HEADING = "We couldn't check this message just now.";
const riskWords = (text) => [...text.matchAll(/\b(high|medium|low)\b/gi)].map((m) => m[0]);
const results = { phase, base, startedAt: new Date().toISOString(), checks: [], requests: [] };
const record = (name, status, detail) => {
  results.checks.push({ name, status, ...detail });
  console.log(`${status}  ${name}`);
};

// One POST from this machine. Records what the edge or the function sent back.
async function post(label, headers = {}) {
  const at = new Date().toISOString();
  const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ message: "" }) });
  const body = await res.text();
  const row = {
    label,
    at,
    status: res.status,
    contentType: res.headers.get("content-type"),
    server: res.headers.get("server"),
    xVercelId: res.headers.get("x-vercel-id"),
    xVercelMitigated: res.headers.get("x-vercel-mitigated"),
    xMatchedPath: res.headers.get("x-matched-path"),
    body: body.slice(0, 200),
  };
  results.requests.push(row);
  return row;
}

const readAnswer = (page) =>
  page.evaluate(() => {
    const h1 = document.querySelector("h1");
    return {
      heading: h1?.textContent?.trim() ?? null,
      headingCount: document.querySelectorAll("h1").length,
      focusOnHeading: document.activeElement === h1,
      contacts: [...document.querySelectorAll(".contacts li")].map((li) => li.querySelector(".how")?.textContent ?? null),
      bodyText: document.body.innerText,
      errorPage: /Application error|This page couldn.t load|Internal Server Error|Unhandled Runtime Error|Too Many Requests/i.test(document.body.innerText),
    };
  });

// A real browser submit with no interception: Maria, then the message, then Get guidance.
async function browserSubmit(fixtureId, shot) {
  const browser = await chromium.launch({ executablePath });
  results.chromium = browser.version();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const seen = [];
  const consoleErrors = [];
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
  page.on("response", async (r) => {
    if (r.url() === endpoint) seen.push({ at: new Date().toISOString(), status: r.status(), server: r.headers()["server"] ?? null, xVercelMitigated: r.headers()["x-vercel-mitigated"] ?? null, contentType: r.headers()["content-type"] ?? null });
  });
  await page.goto(base);
  await page.waitForFunction(() => {
    const m = document.querySelector("main");
    return m && Object.keys(m).some((k) => k.startsWith("__react"));
  });
  await page.waitForLoadState("networkidle");
  await page.fill("#helper", "Maria");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.waitForTimeout(350);
  await page.focus("#msg");
  await page.keyboard.insertText(messageOf(fixtureId));
  await page.getByRole("button", { name: "Get guidance", exact: true }).click();
  await page.waitForSelector(".answer", { timeout: 30000 });
  await page.waitForTimeout(350);
  const a = await readAnswer(page);
  await page.screenshot({ path: path.join(outDir, shot), fullPage: true });
  await browser.close();
  return { a, seen, consoleErrors };
}

if (phase === "burst") {
  for (let i = 1; i <= 31; i++) await post(`empty #${i}`);
  const first30 = results.requests.slice(0, 30);
  const r31 = results.requests[30];
  const all400 = first30.every((r) => r.status === 400 && /application\/json/.test(r.contentType ?? "") && !r.xVercelMitigated);
  record("Requests 1-30 (empty message): 400 JSON from the function", all400 ? "VERIFIED" : "NOT VERIFIED", { statuses: first30.map((r) => r.status) });
  const edge429 = r31.status === 429;
  record(`Request 31 (empty message): 429 from the edge (x-vercel-mitigated: ${r31.xVercelMitigated})`, edge429 ? "VERIFIED" : "NOT VERIFIED", { response: r31 });

  if (edge429) {
    const { a, seen, consoleErrors } = await browserSubmit("bank-login-text", "browser-submit-in-window.png");
    const words = riskWords(a.bodyText);
    const ok = seen.length === 1 && seen[0].status === 429 && a.heading === FALLBACK_HEADING && a.headingCount === 1 && a.focusOnHeading && words.length === 0 && /Show the message to Maria/.test(a.bodyText) && a.contacts.includes("877-908-3360") && !a.errorPage;
    record(`Browser submit in the window (no interception): request got ${seen.map((s) => s.status).join(",")}, page shows "${a.heading}", no risk word, no error page`, ok ? "VERIFIED" : "NOT VERIFIED", { network: seen, riskWordsFound: words, consoleErrors, heading: a.heading, focusOnHeading: a.focusOnHeading, contacts: a.contacts, errorPage: a.errorPage, bodyText: a.bodyText });
  } else record("Browser submit in the window", "NOT RUN", { why: "request 31 was not 429, so a submit could reach Gemini" });

  for (const [label, value] of [["header timeout", "timeout"], ["header empty", ""], ["header bogus", "bogus"]]) {
    const r = await post(label, { "x-second-look-test-failure": value });
    record(`x-second-look-test-failure: ${JSON.stringify(value)} in the window: 429 from the edge`, r.status === 429 ? "VERIFIED" : "NOT VERIFIED", { response: r });
  }
} else {
  const { a, seen, consoleErrors } = await browserSubmit("pharmacy-ready-text", "after-window-normal.png");
  const ok = seen.length === 1 && seen[0].status === 200 && a.heading !== FALLBACK_HEADING && !a.errorPage;
  record(`After the window: a normal submit got ${seen.map((s) => s.status).join(",")} and the answer "${a.heading}"`, ok ? "VERIFIED" : "NOT VERIFIED", { network: seen, consoleErrors, heading: a.heading, bodyText: a.bodyText });
}

results.finishedAt = new Date().toISOString();
writeFileSync(path.join(outDir, `results-${phase}.json`), JSON.stringify(results, null, 2) + "\n");
const bad = results.checks.filter((c) => c.status !== "VERIFIED").length;
console.log(`${results.checks.length - bad} of ${results.checks.length} VERIFIED`);
process.exit(bad ? 1 : 0);
