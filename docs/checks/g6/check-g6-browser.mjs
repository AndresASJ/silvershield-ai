// G6 (B14) browser checks: P1 onboarding and P7 accessibility on the final production build.
// Adapted from scripts/browser/check-b11.mjs, which stays unchanged with its B11 evidence.
//
//   node docs/checks/g6/check-g6-browser.mjs <base-url> <out-dir>
//
// The only change from B11: the replayed answers come from fresh production rows of the
// current source (f1455 runtime): fixtures/runs/g6-production.json (B14 full run) first, then
// the B13 real proof run fixtures/runs/b13-s1-production-f1455.json only for a state the G6
// run lacks (its new-number-text row fell back with a Gemini 503). Never B9's old answers.
// Every answer state is browser-intercepted (page.route fulfil): 0 POSTs to /api/guidance
// leave the browser and 0 Gemini calls happen here. Any other guidance request is aborted and
// counted as a failure.
// Replayed UI coverage is not fresh generation; the separate real submissions live in
// docs/checks/g6/real-submissions.mjs.
//
// Needs playwright-core and a Chromium build, neither an app dependency:
//   PLAYWRIGHT_CORE  default /tmp/ss-b7/node_modules/playwright-core
//   CHROMIUM         default Playwright's cached chromium-1243
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const [base, outDir] = process.argv.slice(2);
if (!base || !outDir) {
  console.error("usage: node docs/checks/g6/check-g6-browser.mjs <base-url> <out-dir>");
  process.exit(2);
}
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath =
  process.env.CHROMIUM ??
  path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, "../../..");
const measurePath = path.join(root, "scripts/browser/measure.js");
const axePath = path.join(root, "node_modules/axe-core/axe.min.js");
const axeVersion = JSON.parse(readFileSync(path.join(root, "node_modules/axe-core/package.json"), "utf8")).version;
for (const d of ["p1", "p7"]) mkdirSync(path.join(outDir, d), { recursive: true });

const fixtures = JSON.parse(readFileSync(path.join(root, "fixtures/messages.json"), "utf8"));
const messageOf = (id) => (fixtures.messages ?? fixtures).find((m) => m.id === id).message;
const RUNS = ["fixtures/runs/g6-production.json", "fixtures/runs/b13-s1-production-f1455.json"];
const runs = RUNS.map((f) => JSON.parse(readFileSync(path.join(root, f), "utf8")));

const STEP1 = "Who would you call if a message felt wrong?";
const STEP2 = "What happened?";
const ANSWERS = {
  high: { id: "grandparent-call-described", heading: "High risk. This is very likely a scam." },
  medium: { id: "new-number-text", heading: "Medium risk. Be careful with this one." },
  low: { id: "pharmacy-ready-text", heading: "Low risk. This looks like a normal message." },
  fallback: { reason: "timeout", heading: "We couldn't check this message just now." },
  region: { reason: "region", heading: "We couldn't check this message here." },
};
for (const [k, a] of Object.entries(ANSWERS)) {
  const match = (r) =>
    a.id ? r.id === a.id && r.reply?.body?.source === "ai" && r.reply.body.risk === k : r.forced === a.reason && r.reply?.body?.source === "fallback" && r.reply.body.reason === a.reason;
  const ri = runs.findIndex((run) => run.rows.some(match));
  if (ri < 0) throw new Error(`no fresh row for the ${k} state in ${RUNS.join(", ")}`);
  const i = runs[ri].rows.findIndex(match);
  const row = runs[ri].rows[i];
  a.body = row.reply.body;
  a.label = `replay of ${RUNS[ri]} rows[${i}] (${row.id}${a.reason ? `, forced ${a.reason}` : ""})`;
  a.message = messageOf(row.id);
}


const results = {
  base,
  mode: "browser-intercepted replay of fresh current-source production rows (0 Gemini calls, 0 POSTs to /api/guidance)",
  startedAt: new Date().toISOString(),
  chromium: null,
  axeCore: axeVersion,
  replays: Object.fromEntries(Object.entries(ANSWERS).map(([k, a]) => [k, a.label])),
  checks: [],
  consoleErrors: [],
  requests: { answeredInBrowser: 0, abortedUnexpected: 0 },
};
function record(predicate, name, verdict, details) {
  results.checks.push({ predicate, name, verdict, ...details });
  console.log(`${verdict.padEnd(14)} ${predicate} ${name}`);
}

const browser = await chromium.launch({ executablePath });
results.chromium = browser.version();

async function newPage({ viewport = { width: 390, height: 844 }, colorScheme = "light", answer = null } = {}) {
  const context = await browser.newContext({ viewport, colorScheme, reducedMotion: "reduce" });
  const page = await context.newPage();
  const tag = `${viewport.width}x${viewport.height} ${colorScheme}`;
  page.on("console", (m) => m.type() === "error" && results.consoleErrors.push({ viewport: tag, text: m.text() }));
  page.on("pageerror", (e) => results.consoleErrors.push({ viewport: tag, text: String(e) }));
  const counter = { requests: 0 };
  await page.route("**/api/guidance", async (route) => {
    counter.requests++;
    if (!answer) {
      results.requests.abortedUnexpected++;
      return route.abort();
    }
    results.requests.answeredInBrowser++;
    await new Promise((r) => setTimeout(r, 150));
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(answer.body) });
  });
  return { context, page, counter };
}

async function open(page) {
  await page.goto(base);
  await page.waitForFunction(() => {
    const m = document.querySelector("main");
    return m && Object.keys(m).some((k) => k.startsWith("__react"));
  });
  await page.waitForLoadState("networkidle");
}
const settle = (page) => page.waitForTimeout(350);
const h1 = (page) => page.evaluate(() => document.querySelector("h1")?.textContent?.trim() ?? null);

// Each screen the P7 checks visit, reached the way a person would.
const SCREENS = [
  { name: "step 1", go: async () => {} },
  { name: "step 1 error", go: async (page) => { await page.fill("#helper", "Maria 555-0100"); await page.getByRole("button", { name: "Next", exact: true }).click(); } },
  { name: "step 2", go: async (page) => { await page.fill("#helper", "Maria"); await page.getByRole("button", { name: "Next", exact: true }).click(); await settle(page); } },
  { name: "step 2 error", go: async (page) => { await page.getByRole("button", { name: "Skip this", exact: true }).click(); await settle(page); await page.getByRole("button", { name: "Get guidance", exact: true }).click(); } },
  ...Object.keys(ANSWERS).map((k) => ({
    name: `${k} answer`,
    answer: ANSWERS[k],
    go: async (page) => {
      await page.fill("#helper", "Maria");
      await page.getByRole("button", { name: "Next", exact: true }).click();
      await settle(page);
      await page.focus("#msg");
      await page.keyboard.insertText(ANSWERS[k].message);
      await page.getByRole("button", { name: "Get guidance", exact: true }).click();
      await page.waitForSelector(".answer", { timeout: 20000 });
    },
  })),
];
const slug = (s) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();

// ---------- P1: fresh profile to the paste screen, named and skipped ----------
for (const path_ of ["named", "skipped"]) {
  const { context, page, counter } = await newPage();
  await open(page);
  const seen = [await h1(page)];
  await page.screenshot({ path: path.join(outDir, "p1", `${path_}-1-step1.png`) });
  if (path_ === "named") {
    await page.fill("#helper", "Maria");
    await page.getByRole("button", { name: "Next", exact: true }).click();
  } else await page.getByRole("button", { name: "Skip this", exact: true }).click();
  await settle(page);
  seen.push(await h1(page));
  const pasteBox = await page.locator("#msg").isVisible();
  const reminder = await page.evaluate(() => document.querySelector(".reminder p")?.textContent?.trim() ?? null);
  await page.screenshot({ path: path.join(outDir, "p1", `${path_}-2-paste.png`) });
  const screens = new Set(seen).size;
  const ok = seen[0] === STEP1 && seen[1] === STEP2 && pasteBox && screens <= 3 && counter.requests === 0 &&
    (path_ === "named" ? reminder === "We'll remind you to talk to Maria." : reminder === null);
  record("P1", `Fresh profile, ${path_}: "${seen[0]}" -> "${seen[1]}" with the paste box, ${screens} screens (limit 3, designed 2)`, ok ? "VERIFIED" : "NOT VERIFIED", {
    headings: seen, screens, pasteBox, reminder, requests: counter.requests,
    screenshots: [`p1/${path_}-1-step1.png`, `p1/${path_}-2-paste.png`],
  });
  await context.close();
}

// ---------- P7a: axe on every screen, light and dark ----------
for (const theme of ["light", "dark"]) {
  for (const s of SCREENS) {
    const { context, page, counter } = await newPage({ colorScheme: theme, answer: s.answer });
    await open(page);
    await s.go(page);
    await settle(page);
    const heading = await h1(page);
    await page.addScriptTag({ path: axePath });
    const axe = await page.evaluate(async () => {
      const r = await window.axe.run(document, { resultTypes: ["violations", "incomplete"] });
      const brief = (list) => list.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(" ")).slice(0, 5) }));
      return { violations: brief(r.violations), incomplete: brief(r.incomplete), passes: r.passes.length };
    });
    const dataTheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    const file = `p7/axe-${slug(s.name)}-${theme}.png`;
    await page.screenshot({ path: path.join(outDir, file), fullPage: true });
    const expectHeading = s.answer ? s.answer.heading : s.name.startsWith("step 1") ? STEP1 : STEP2;
    const ok = axe.violations.length === 0 && heading === expectHeading && counter.requests === (s.answer ? 1 : 0);
    record("P7", `axe ${axeVersion}, ${s.name}, ${theme}: ${axe.violations.length} violations (${axe.passes} rules pass, ${axe.incomplete.length} need review)`, ok ? "VERIFIED" : "NOT VERIFIED", {
      heading, colorScheme: dataTheme, replay: s.answer?.label ?? null, ...axe, screenshots: [file],
    });
    await context.close();
  }
}

// ---------- P7b: 18 px floor, contrast, no sideways scroll at 320 px and 200% text ----------
const LAYOUTS = [
  { name: "390x844", viewport: { width: 390, height: 844 }, text: 100 },
  { name: "320x568", viewport: { width: 320, height: 568 }, text: 100 },
  { name: "320x568 200% text", viewport: { width: 320, height: 568 }, text: 200 },
];
for (const layout of LAYOUTS) {
  for (const theme of ["light", "dark"]) {
    for (const s of SCREENS) {
      const { context, page, counter } = await newPage({ viewport: layout.viewport, colorScheme: theme, answer: s.answer });
      await open(page);
      if (layout.text !== 100) await page.addStyleTag({ content: `html:root { font-size: ${layout.text}% !important; }` });
      await s.go(page);
      await settle(page);
      await page.evaluate(() => scrollTo(0, 0));
      await page.addScriptTag({ path: measurePath });
      const m = await page.evaluate(() => window.__measure({ rootSel: "body" }));
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll("body *")]
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60)),
      );
      const file = `p7/layout-${slug(layout.name)}-${slug(s.name)}-${theme}.png`;
      await page.screenshot({ path: path.join(outDir, file), fullPage: true });
      const floor = 18 * (layout.text / 100);
      const ok = m.minTextPx >= floor && !m.horizontalOverflow && offenders.length === 0 && m.failingContrast.length === 0 && counter.requests === (s.answer ? 1 : 0);
      record("P7", `${layout.name}, ${theme}, ${s.name}: smallest text ${m.minTextPx} px (floor ${floor}), scrollWidth ${m.scrollWidth}/${m.clientWidth}, ${m.failingContrast.length} contrast failures`, ok ? "VERIFIED" : "NOT VERIFIED", {
        replay: s.answer?.label ?? null,
        minTextPx: m.minTextPx, minTextSample: m.minTextSample, rootFontPx: m.rootFontPx,
        scrollWidth: m.scrollWidth, clientWidth: m.clientWidth, offenders,
        failingContrast: m.failingContrast, tightestContrast: m.tightestContrast, screenshots: [file],
      });
      await context.close();
    }
  }
}

// ---------- P7c: keyboard over every control ----------
// Tab from the top of each screen until focus wraps; every focusable control must be reached
// and show a ring (outline or box-shadow) when focused from the keyboard.
const focusState = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return { tag: "body" };
    const s = getComputedStyle(el);
    const label = el.labels?.[0] ?? el.closest("label");
    const ringOn = (x) => { const c = getComputedStyle(x); return (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || (c.boxShadow && c.boxShadow !== "none"); };
    return {
      tag: el.tagName.toLowerCase(),
      name: (el.getAttribute("aria-label") || el.textContent?.trim() || label?.textContent?.trim() || el.id || "").slice(0, 40),
      id: el.id || null,
      type: el.type ?? null,
      // A native radio's ring may be drawn on its visible label span instead.
      ring: ringOn(el) || (label ? [...label.querySelectorAll("*")].some(ringOn) || ringOn(label) : false),
      outline: `${s.outlineStyle} ${s.outlineWidth}`,
    };
  });
const focusables = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("a[href], button, input, textarea, select, [tabindex]:not([tabindex='-1'])")]
      .filter((el) => el.getClientRects().length && !el.disabled && getComputedStyle(el).visibility !== "hidden")
      .filter((el) => !(el.type === "radio" && !el.checked)) // one tab stop per radio group
      .map((el) => el.id || `${el.tagName.toLowerCase()}:${(el.textContent || el.value || "").trim().slice(0, 30)}`),
  );
for (const theme of ["light", "dark"]) {
  for (const s of SCREENS) {
    const { context, page } = await newPage({ colorScheme: theme, answer: s.answer });
    await open(page);
    await s.go(page);
    await settle(page);
    const expected = await focusables(page);
    await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
    // A screen with an error starts with focus on the field, so the first Tab moves past it; let
    // focus wrap through the document start once so the field is reached on the way round.
    const visited = [];
    let wraps = 0;
    for (let i = 0; i < expected.length + 6; i++) {
      await page.keyboard.press("Tab");
      const f = await focusState(page);
      if (f.tag === "body") { if (++wraps > 1) break; continue; }
      const key = f.id || `${f.tag}:${f.name.slice(0, 30)}`;
      if (visited.some((v) => v.key === key)) break;
      visited.push({ key, ...f });
    }
    const missing = expected.filter((e) => !visited.some((v) => v.key === e || (v.tag === "input" && v.type === "radio" && e.startsWith("input:"))));
    const noRing = visited.filter((v) => !v.ring);
    const file = `p7/keyboard-${slug(s.name)}-${theme}.png`;
    await page.screenshot({ path: path.join(outDir, file) });
    const ok = visited.length > 0 && missing.length === 0 && noRing.length === 0;
    record("P7", `Keyboard, ${s.name}, ${theme}: ${visited.length} tab stops, ${missing.length} unreached, ${noRing.length} without a visible ring${missing.length ? ` (unreached: ${missing.join(", ")})` : ""}`, ok ? "VERIFIED" : "NOT VERIFIED", {
      order: visited.map((v) => `${v.key}${v.ring ? "" : " (no ring)"}`), expected, missing, noRing, screenshots: [file],
    });
    await context.close();
  }
}

// Operating each control from the keyboard alone: Screen colors with arrows, Next/Skip with Enter,
// Change, Back, Get guidance, Check another.
{
  const { context, page, counter } = await newPage({ answer: ANSWERS.high });
  await open(page);
  const log = [];
  const note = async (step) => log.push({ step, heading: await h1(page), focus: (await focusState(page)).name, theme: await page.evaluate(() => document.documentElement.dataset.theme ?? "device") });
  await page.focus("input[name='screen-colors']:checked");
  await page.keyboard.press("ArrowRight");
  await note("ArrowRight on Screen colors");
  await page.keyboard.press("ArrowRight");
  await note("ArrowRight again");
  const darkChosen = log.at(-1).theme;
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await note("back to Device setting");
  await page.focus("#helper");
  await page.keyboard.type("Maria");
  await page.keyboard.press("Enter");
  await settle(page);
  await note("Enter in the name field");
  await page.getByRole("button", { name: "Back", exact: true }).focus();
  await page.keyboard.press("Enter");
  await settle(page);
  await note("Enter on Back");
  await page.getByRole("button", { name: "Skip this", exact: true }).focus();
  await page.keyboard.press("Enter");
  await settle(page);
  await note("Enter on Skip this");
  await page.focus("#msg");
  await page.keyboard.insertText(ANSWERS.high.message);
  await page.getByRole("button", { name: "Get guidance", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.waitForSelector(".answer", { timeout: 20000 });
  await settle(page);
  await note("Enter on Get guidance");
  await page.getByRole("button", { name: "Check another message", exact: true }).focus();
  await page.keyboard.press("Enter");
  await settle(page);
  await note("Enter on Check another message");
  const h = log.map((l) => l.heading);
  const ok = darkChosen === "dark" && log[2].theme === "device" && h[3] === STEP2 && h[4] === STEP1 && h[5] === STEP2 && h[6] === ANSWERS.high.heading && h[7] === STEP2 && counter.requests === 1;
  record("P7", "Keyboard operation: arrows change Screen colors (Dark, then back to Device setting); Enter submits the name, Back, Skip this, Get guidance and Check another message", ok ? "VERIFIED" : "NOT VERIFIED", { log, requests: counter.requests });
  const changeVisible = await page.locator("button.link").count();
  await context.close();
  // Change (shown only when a helper is named) is covered by B8's keyboard check; recorded here for the map.
  results.changeLinkOnSkippedPath = changeVisible;
}

await browser.close();
results.finishedAt = new Date().toISOString();
writeFileSync(path.join(outDir, "results.json"), JSON.stringify(results, null, 2) + "\n");
const failed = results.checks.filter((c) => c.verdict !== "VERIFIED");
console.log(`\n${results.checks.length - failed.length} of ${results.checks.length} VERIFIED; console errors ${results.consoleErrors.length}; requests ${JSON.stringify(results.requests)}`);
process.exit(failed.length || results.consoleErrors.length || results.requests.abortedUnexpected ? 1 : 0);
