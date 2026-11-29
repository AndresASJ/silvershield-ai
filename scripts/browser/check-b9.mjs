// B9 browser checks (docs/plan.md, B9 Verification): compact answer A and the client fallback.
//
//   node scripts/browser/check-b9.mjs <base-url> <out-dir> --fresh   the three fresh answers (3 Gemini calls)
//   node scripts/browser/check-b9.mjs <base-url> <out-dir>           everything else (0 Gemini calls)
//
// --fresh sends one real request each for grandparent-call-described, new-number-text and
// pharmacy-ready-text, saves each response to <out-dir>/responses/<id>.json the moment it
// arrives, and never sends a case whose response is already saved. So a rerun costs nothing.
//
// Without --fresh, no request reaches Gemini: answers are replayed in the browser (page.route)
// from <out-dir>/responses/ when present, else from saved runs, and every replay carries its
// source in the results. Forced fallbacks go to the server with the P6 test header, which
// skips Gemini. Any other request is aborted and counted as a failure.
//
// Needs playwright-core and a Chromium build, neither of which is an app dependency:
//   PLAYWRIGHT_CORE  folder of an installed playwright-core (default /tmp/ss-b7/node_modules/playwright-core)
//   CHROMIUM         Chromium executable (default: Playwright's cached chromium-1243)
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const fresh = args.includes("--fresh");
const [base, outDir] = args.filter((a) => !a.startsWith("--"));
if (!base || !outDir) {
  console.error("usage: node scripts/browser/check-b9.mjs <base-url> <out-dir> [--fresh]");
  process.exit(2);
}
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath =
  process.env.CHROMIUM ??
  path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, "../..");
const measurePath = path.join(here, "measure.js");
const responsesDir = path.join(outDir, "responses");
mkdirSync(responsesDir, { recursive: true });

const fixtures = JSON.parse(readFileSync(path.join(root, "fixtures/messages.json"), "utf8"));
const messageOf = (id) => (fixtures.messages ?? fixtures).find((m) => m.id === id).message;

const RISK_HEADING = {
  high: "High risk. This is very likely a scam.",
  medium: "Medium risk. Be careful with this one.",
  low: "Low risk. This looks like a normal message.",
};
const FALLBACK_HEADING = "We couldn't check this message just now.";
const REGION_HEADING = "We couldn't check this message here.";
const REGION_LINE = "Second Look can't check messages sent from your country yet.";
const RISK_WORD = /\b(high|medium|low)\b/i;
const TEST_HEADER = "x-second-look-test-failure";
const FRESH_CASES = ["grandparent-call-described", "new-number-text", "pharmacy-ready-text"];

const results = {
  base,
  mode: fresh ? "fresh" : "replay and forced (0 Gemini calls)",
  startedAt: new Date().toISOString(),
  chromium: null,
  answers: {},
  checks: [],
  consoleErrors: [],
  // Chromium's own "Failed to load resource" line for a request a check fails on purpose (429, abort).
  expectedNetworkErrors: [],
  requests: { freshToServer: 0, forcedToServer: 0, answeredInBrowser: 0, abortedUnexpected: 0 },
};

function record(name, verdict, details) {
  results.checks.push({ name, verdict, ...details });
  console.log(`${verdict.padEnd(14)} ${name}`);
}

const browser = await chromium.launch({ executablePath });
results.chromium = browser.version();

// handler(route, request) decides what each /api/guidance request gets; null aborts it as unexpected.
async function newPage({ viewport = { width: 390, height: 844 }, colorScheme = "light", reducedMotion = "reduce", handler = null, failsOnPurpose = false } = {}) {
  const context = await browser.newContext({ viewport, colorScheme, reducedMotion });
  const page = await context.newPage();
  const tag = `${viewport.width}x${viewport.height}`;
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const expected = failsOnPurpose && m.text().startsWith("Failed to load resource");
    (expected ? results.expectedNetworkErrors : results.consoleErrors).push({ viewport: tag, text: m.text() });
  });
  page.on("pageerror", (e) => results.consoleErrors.push({ viewport: tag, text: String(e) }));
  const counter = { requests: 0 };
  await page.route("**/api/guidance", async (route) => {
    counter.requests++;
    if (!handler) {
      results.requests.abortedUnexpected++;
      return route.abort();
    }
    return handler(route);
  });
  // Every animation that starts, read the moment it starts, so a 240 ms one can't end unseen.
  await page.addInitScript(() => {
    window.__anims = [];
    document.addEventListener("animationstart", (e) => {
      for (const a of document.getAnimations()) {
        if (a.animationName !== e.animationName) continue;
        window.__anims.push({
          name: a.animationName,
          target: a.effect?.target?.className ?? null,
          duration: a.effect?.getTiming().duration,
          keyframes: a.effect?.getKeyframes().map((k) => ({ offset: k.offset, opacity: k.opacity ?? null, transform: k.transform ?? null })),
        });
      }
    });
  });
  return { context, page, counter };
}

const replay = (body, status = 200, contentType = "application/json") => async (route) => {
  results.requests.answeredInBrowser++;
  await new Promise((r) => setTimeout(r, 200));
  return route.fulfill({ status, contentType, body: typeof body === "string" ? body : JSON.stringify(body) });
};

// The real server, with the P6 test header: the route returns that fallback without calling Gemini.
const forced = (reason, saveAs) => async (route) => {
  results.requests.forcedToServer++;
  const response = await route.fetch({ headers: { ...route.request().headers(), [TEST_HEADER]: reason } });
  const text = await response.text();
  if (saveAs) writeFileSync(path.join(responsesDir, saveAs), JSON.stringify({ forced: reason, status: response.status(), at: new Date().toISOString(), body: JSON.parse(text) }, null, 2) + "\n");
  return route.fulfill({ response, body: text });
};

async function open(page) {
  await page.goto(base);
  await page.waitForFunction(() => {
    const m = document.querySelector("main");
    return m && Object.keys(m).some((k) => k.startsWith("__react"));
  });
  await page.waitForLoadState("networkidle");
}

const settle = (page) => page.waitForTimeout(350); // longer than the 280 ms slide and the 240 ms fade

// Name Maria, paste the message, press Get guidance, wait for the answer.
async function submit(page, message, helper = "Maria") {
  if (helper) {
    await page.fill("#helper", helper);
    await page.getByRole("button", { name: "Next", exact: true }).click();
  } else await page.getByRole("button", { name: "Skip this", exact: true }).click();
  await settle(page);
  await page.focus("#msg");
  await page.keyboard.insertText(message);
  await page.evaluate(() => (window.__anims = []));
  await page.getByRole("button", { name: "Get guidance", exact: true }).click();
  await page.waitForSelector(".answer", { timeout: 20000 });
  await settle(page);
}

// What the answer screen shows, read from the rendered page.
const readAnswer = (page) =>
  page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const action = document.querySelector(".a-action");
    const r = action?.getBoundingClientRect();
    return {
      heading: h1?.textContent?.trim() ?? null,
      headingCount: document.querySelectorAll("h1").length,
      focusOnHeading: document.activeElement === h1,
      sub: document.querySelector(".a-sub")?.textContent?.trim() ?? null,
      sections: [...document.querySelectorAll(".answer h2")].map((h) => h.textContent.trim()),
      nextStep: action?.textContent?.trim() ?? null,
      nextStepBottom: r ? Math.round(r.bottom + scrollY) : null,
      viewportHeight: innerHeight,
      contacts: [...document.querySelectorAll(".contacts li")].map((li) => ({
        name: li.querySelector(".name")?.textContent,
        how: li.querySelector(".how")?.textContent ?? null,
        links: li.querySelectorAll("a").length,
      })),
      links: document.querySelectorAll("main a").length,
      bodyText: document.body.innerText,
      bandClass: document.querySelector(".a-verdict")?.className ?? null,
      errorPage: /Application error|This page couldn.t load|Internal Server Error|Unhandled Runtime Error/i.test(document.body.innerText),
      anims: window.__anims.filter((a) => a.name === "enter-answer"),
    };
  });

function motionOk(a) {
  const fade = a.anims[0];
  if (!fade || a.anims.length !== 1) return false;
  const from = fade.keyframes.find((k) => k.offset === 0);
  const to = fade.keyframes.find((k) => k.offset === 1);
  const noTransform = fade.keyframes.every((k) => k.transform === null || k.transform === "none");
  return fade.duration === 240 && Number(from?.opacity) === 0.2 && Number(to?.opacity) === 1 && noTransform && /stage/.test(fade.target);
}

const riskWords = (text) => [...text.matchAll(new RegExp(RISK_WORD, "gi"))].map((m) => m[0]);

// ---------- fresh answers: one real request each ----------
if (fresh) {
  for (const id of FRESH_CASES) {
    const file = path.join(responsesDir, `${id}.json`);
    if (existsSync(file)) {
      console.log(`SKIPPED        ${id}: response already saved, no request sent`);
      continue;
    }
    const handler = async (route) => {
      results.requests.freshToServer++;
      const started = Date.now();
      const response = await route.fetch();
      const text = await response.text();
      let body;
      try { body = JSON.parse(text); } catch { body = text; }
      writeFileSync(file, JSON.stringify({ id, fresh: true, status: response.status(), ms: Date.now() - started, at: new Date().toISOString(), body }, null, 2) + "\n");
      return route.fulfill({ response, body: text });
    };
    const { context, page, counter } = await newPage({ reducedMotion: "no-preference", handler });
    await open(page);
    await submit(page, messageOf(id));
    await page.evaluate(() => scrollTo(0, 0));
    const a = await readAnswer(page);
    const saved = JSON.parse(readFileSync(file, "utf8"));
    const body = saved.body;
    const shot = `fresh-${id}-390x844.png`;
    await page.screenshot({ path: path.join(outDir, shot) });
    await page.screenshot({ path: path.join(outDir, `fresh-${id}-390x844-full.png`), fullPage: true });
    const expected = body.source === "ai" ? RISK_HEADING[body.risk] : body.reason === "region" ? REGION_HEADING : FALLBACK_HEADING;
    const ok = counter.requests === 1 && a.heading === expected && a.focusOnHeading && motionOk(a) && a.nextStepBottom <= a.viewportHeight && !a.errorPage;
    record(`Fresh ${id} (returned ${body.source === "ai" ? body.risk : `fallback ${body.reason}`}), 390x844: heading matches the response, focus on it, 240 ms fade from 0.2 with no transform, next step bottom ${a.nextStepBottom} px inside ${a.viewportHeight} px`, ok ? "VERIFIED" : "NOT VERIFIED", {
      response: path.relative(outDir, file),
      returned: body.source === "ai" ? { risk: body.risk, scamType: body.scamType } : { fallback: body.reason },
      requests: counter.requests,
      ...a,
      bodyText: undefined,
      screenshots: [shot, `fresh-${id}-390x844-full.png`],
    });
    await context.close();
  }
  await finish();
}

// ---------- replay sources: fresh production responses first, saved runs otherwise ----------
function savedRow(run, id) {
  const r = JSON.parse(readFileSync(path.join(root, "fixtures/runs", run), "utf8"));
  return r.rows.find((x) => x.id === id && !x.forced).reply.body;
}
const SAVED = {
  high: { source: "fixtures/runs/b6-production-final.json grandparent-call-described (saved production run)", body: () => savedRow("b6-production-final.json", "grandparent-call-described") },
  medium: { source: "fixtures/runs/b6-medium-new-number-run1.json new-number-text (saved real medium answer, local run with production Gemini key)", body: () => savedRow("b6-medium-new-number-run1.json", "new-number-text") },
  low: { source: "fixtures/runs/b4-production.json pharmacy-ready-text (saved production run)", body: () => savedRow("b4-production.json", "pharmacy-ready-text") },
};
const ANSWERS = {};
for (const risk of ["high", "medium", "low"]) {
  const freshOne = FRESH_CASES.map((id) => path.join(responsesDir, `${id}.json`))
    .filter(existsSync)
    .map((f) => ({ f, saved: JSON.parse(readFileSync(f, "utf8")) }))
    .find(({ saved }) => saved.body?.source === "ai" && saved.body.risk === risk);
  ANSWERS[risk] = freshOne
    ? { label: `replay of fresh response ${path.relative(root, freshOne.f)}`, body: freshOne.saved.body, message: messageOf(freshOne.saved.id) }
    : { label: `replay of ${SAVED[risk].source}`, body: SAVED[risk].body(), message: messageOf({ high: "grandparent-call-described", medium: "new-number-text", low: "pharmacy-ready-text" }[risk]) };
  results.answers[risk] = ANSWERS[risk].label;
  console.log(`answer ${risk}: ${ANSWERS[risk].label}`);
}

// ---------- 1. Each answer replayed: heading, focus, fade, next step inside the first view ----------
for (const risk of ["high", "medium", "low"]) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) {
    const { context, page, counter } = await newPage({ viewport, reducedMotion: "no-preference", handler: replay(ANSWERS[risk].body) });
    await open(page);
    await submit(page, ANSWERS[risk].message);
    await page.evaluate(() => scrollTo(0, 0));
    const a = await readAnswer(page);
    const vp = `${viewport.width}x${viewport.height}`;
    const shot = `answer-${risk}-${vp}.png`;
    await page.screenshot({ path: path.join(outDir, shot) });
    const ok = counter.requests === 1 && a.heading === RISK_HEADING[risk] && a.heading.startsWith(risk[0].toUpperCase() + risk.slice(1) + " risk") && a.focusOnHeading && motionOk(a) && a.nextStepBottom <= a.viewportHeight;
    record(`${risk} answer (${ANSWERS[risk].label}), ${vp}: "${a.heading}", focus on it, 240 ms fade from 0.2, next step bottom ${a.nextStepBottom} px inside ${a.viewportHeight} px`, ok ? "VERIFIED" : "NOT VERIFIED", {
      replay: ANSWERS[risk].label,
      ...a,
      bodyText: undefined,
      screenshots: [shot],
    });
    await context.close();
  }
}

// ---------- 2. Reduced motion: no fade ----------
{
  const { context, page } = await newPage({ reducedMotion: "reduce", handler: replay(ANSWERS.high.body) });
  await open(page);
  await submit(page, ANSWERS.high.message);
  const running = await page.evaluate(() => ({ started: window.__anims.length, now: document.getAnimations().length }));
  record("Reduced motion: no animation starts on the answer", running.started === 0 && running.now === 0 ? "VERIFIED" : "NOT VERIFIED", { replay: ANSWERS.high.label, ...running });
  await context.close();
}

// ---------- 3. Forced server fallback (test header, 0 Gemini calls) ----------
{
  const { context, page, counter } = await newPage({ handler: forced("timeout", "forced-timeout.json") });
  await open(page);
  await submit(page, messageOf("bank-login-text"));
  await page.evaluate(() => scrollTo(0, 0));
  const a = await readAnswer(page);
  await page.screenshot({ path: path.join(outDir, "forced-timeout.png"), fullPage: true });
  const aarp = a.contacts.find((c) => c.name === "AARP Fraud Watch Network Helpline");
  const words = riskWords(a.bodyText);
  const ok = counter.requests === 1 && a.heading === FALLBACK_HEADING && a.focusOnHeading && words.length === 0 && aarp?.how === "877-908-3360" && aarp.links === 0 && a.links === 0 && !a.sections.includes("What it is") && !a.errorPage;
  record(`Forced timeout (server, test header): "${a.heading}", no High/Medium/Low anywhere, AARP 877-908-3360 as plain text`, ok ? "VERIFIED" : "NOT VERIFIED", {
    response: "responses/forced-timeout.json",
    riskWordsFound: words,
    ...a,
    screenshots: ["forced-timeout.png"],
  });
  await context.close();
}

// ---------- 4. Forced region (test header, 0 Gemini calls) ----------
{
  const { context, page, counter } = await newPage({ handler: forced("region", "forced-region.json") });
  await open(page);
  await submit(page, messageOf("bank-login-text"));
  await page.evaluate(() => scrollTo(0, 0));
  const a = await readAnswer(page);
  await page.screenshot({ path: path.join(outDir, "forced-region.png"), fullPage: true });
  const words = riskWords(a.bodyText);
  const ok = counter.requests === 1 && a.heading === REGION_HEADING && a.sub === REGION_LINE && words.length === 0 && a.contacts.length === 0 && !/877|try Second Look again/.test(a.bodyText) && !a.sections.includes("Who can help") && !a.errorPage;
  record(`Forced region (server, test header): "${a.heading}" / "${a.sub}", no contacts, no "try again", no risk word`, ok ? "VERIFIED" : "NOT VERIFIED", {
    response: "responses/forced-region.json",
    riskWordsFound: words,
    ...a,
    screenshots: ["forced-region.png"],
  });
  await context.close();
}

// ---------- 5. Client fallback: the request itself fails ----------
const CLIENT_CASES = [
  { name: "edge 429 with an HTML body", handler: replay("<!doctype html><html><body><h1>429 Too Many Requests</h1></body></html>", 429, "text/html") },
  { name: "request aborted (network cut)", handler: async (route) => { results.requests.answeredInBrowser++; return route.abort("internetdisconnected"); } },
  { name: "200 with {}", handler: replay({}) },
];
for (const c of CLIENT_CASES) {
  const { context, page, counter } = await newPage({ handler: c.handler, failsOnPurpose: true });
  await open(page);
  await submit(page, messageOf("bank-login-text"));
  await page.evaluate(() => scrollTo(0, 0));
  const a = await readAnswer(page);
  const shot = `client-fallback-${c.name.replace(/[^a-z0-9]+/gi, "-").replace(/-+$/, "").toLowerCase()}.png`;
  await page.screenshot({ path: path.join(outDir, shot), fullPage: true });
  const words = riskWords(a.bodyText);
  const ok = counter.requests === 1 && a.heading === FALLBACK_HEADING && a.headingCount === 1 && a.focusOnHeading && words.length === 0 && /Show the message to Maria/.test(a.bodyText) && a.contacts.some((x) => x.how === "877-908-3360") && !a.errorPage && !/429|Too Many/.test(a.bodyText);
  record(`Client fallback, ${c.name}: "${a.heading}", Maria in the steps, no risk word, no error page`, ok ? "VERIFIED" : "NOT VERIFIED", {
    riskWordsFound: words,
    ...a,
    screenshots: [shot],
  });
  await context.close();
}

// ---------- 6. Check another message ----------
{
  const { context, page, counter } = await newPage({ handler: replay(ANSWERS.high.body) });
  await open(page);
  await submit(page, ANSWERS.high.message);
  await page.focus("text=Check another message");
  await page.keyboard.press("Enter");
  await settle(page);
  const after = await page.evaluate(() => ({
    heading: document.querySelector("h1")?.textContent?.trim(),
    focusOnHeading: document.activeElement === document.querySelector("h1"),
    box: document.getElementById("msg")?.value,
    reminder: document.querySelector(".reminder p")?.textContent?.trim() ?? null,
  }));
  await page.screenshot({ path: path.join(outDir, "check-another.png") });
  const ok = counter.requests === 1 && after.heading === "What happened?" && after.focusOnHeading && after.box === "" && after.reminder === "We'll remind you to talk to Maria.";
  record(`Check another message (keyboard): back to "What happened?" with focus, box empty, reminder "${after.reminder}"`, ok ? "VERIFIED" : "NOT VERIFIED", { replay: ANSWERS.high.label, ...after, screenshots: ["check-another.png"] });
  await context.close();
}

// ---------- 7. B8 layout checks on the answer screens ----------
const forcedBody = (name) => JSON.parse(readFileSync(path.join(responsesDir, name), "utf8")).body;
const SCREENS = [
  { name: "high", body: ANSWERS.high.body, label: ANSWERS.high.label },
  { name: "medium", body: ANSWERS.medium.body, label: ANSWERS.medium.label },
  { name: "low", body: ANSWERS.low.body, label: ANSWERS.low.label },
  { name: "fallback", body: forcedBody("forced-timeout.json"), label: "replay of responses/forced-timeout.json (server, test header)" },
  { name: "region", body: forcedBody("forced-region.json"), label: "replay of responses/forced-region.json (server, test header)" },
];
const LAYOUTS = [
  { name: "320x568", viewport: { width: 320, height: 568 }, text: 100 },
  { name: "640x450", viewport: { width: 640, height: 450 }, text: 100 },
  { name: "390x844 200% text", viewport: { width: 390, height: 844 }, text: 200 },
  { name: "320x568 200% text", viewport: { width: 320, height: 568 }, text: 200 },
];
for (const layout of LAYOUTS) {
  for (const theme of ["light", "dark"]) {
    for (const screen of SCREENS) {
      const { context, page, counter } = await newPage({ viewport: layout.viewport, colorScheme: theme, handler: replay(screen.body) });
      await open(page);
      if (layout.text !== 100) await page.addStyleTag({ content: `html:root { font-size: ${layout.text}% !important; }` });
      await submit(page, messageOf("bank-login-text"));
      await page.evaluate(() => scrollTo(0, 0));
      await page.addScriptTag({ path: measurePath });
      const m = await page.evaluate(() => window.__measure());
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll("main *")]
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60)),
      );
      const file = `layout-${layout.name.replace(/[ %]+/g, "-")}-${screen.name}-${theme}.png`.replace(/-+/g, "-");
      await page.screenshot({ path: path.join(outDir, file), fullPage: true });
      const floor = 18 * (layout.text / 100);
      const ok = m.minTextPx >= floor && !m.horizontalOverflow && offenders.length === 0 && m.failingContrast.length === 0 && counter.requests === 1;
      record(`${layout.name}, ${theme}, ${screen.name} answer: text ≥ ${floor} px, no horizontal scroll, contrast passes`, ok ? "VERIFIED" : "NOT VERIFIED", {
        replay: screen.label,
        minTextPx: m.minTextPx,
        minTextSample: m.minTextSample,
        rootFontPx: m.rootFontPx,
        scrollWidth: m.scrollWidth,
        clientWidth: m.clientWidth,
        offenders,
        failingContrast: m.failingContrast,
        tightestContrast: m.tightestContrast,
        screenshots: [file],
      });
      await context.close();
    }
  }
}

await finish();

async function finish() {
  await browser.close();
  results.finishedAt = new Date().toISOString();
  const name = fresh ? "results-fresh.json" : "results.json";
  writeFileSync(path.join(outDir, name), JSON.stringify(results, null, 2) + "\n");
  const failed = results.checks.filter((c) => c.verdict !== "VERIFIED");
  console.log(`\n${results.checks.length - failed.length} of ${results.checks.length} VERIFIED; console errors ${results.consoleErrors.length}; requests ${JSON.stringify(results.requests)}`);
  process.exit(failed.length || results.consoleErrors.length || results.requests.abortedUnexpected ? 1 : 0);
}
