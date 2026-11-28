// B8 browser checks (docs/plan.md, B8 Verification): keyboard path with focus, invalid helper
// name, empty paste, tap-triggered slide and reduced motion, Get guidance position with the USPS
// fixture, 18 px floor and no horizontal scroll, the static checking state.
//
// No guidance request reaches the server, so it makes no Gemini call. Every check counts requests
// to /api/guidance; the checking-state check answers them inside the browser (page.route) with a
// fixed fallback body and records that they never left it.
//
//   node scripts/browser/check-b8.mjs <base-url> <out-dir>
//
// Needs playwright-core and a Chromium build, neither of which is an app dependency:
//   PLAYWRIGHT_CORE  folder of an installed playwright-core (default /tmp/ss-b7/node_modules/playwright-core)
//   CHROMIUM         Chromium executable (default: Playwright's cached chromium-1243)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const [base, outDir] = process.argv.slice(2);
if (!base || !outDir) {
  console.error("usage: node scripts/browser/check-b8.mjs <base-url> <out-dir>");
  process.exit(2);
}
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath =
  process.env.CHROMIUM ??
  path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const here = path.dirname(new URL(import.meta.url).pathname);
const measurePath = path.join(here, "measure.js");
mkdirSync(outDir, { recursive: true });

const fixtures = JSON.parse(readFileSync(path.join(here, "../../fixtures/messages.json"), "utf8"));
const USPS = (fixtures.messages ?? fixtures).find((m) => m.id === "package-redelivery-text").message;

const HELPER_ERROR = "Use just a first name, like Maria.";
const EMPTY_ERROR = "Paste the message, or tell us what happened, first.";
const STEP1 = "Who would you call if a message felt wrong?";
const STEP2 = "What happened?";

const results = {
  base,
  startedAt: new Date().toISOString(),
  chromium: null,
  uspsFixture: { id: "package-redelivery-text", characters: USPS.length },
  checks: [],
  consoleErrors: [],
  guidanceRequestsToServer: 0,
  guidanceRequestsAnsweredInBrowser: 0,
};

function record(name, verdict, details) {
  results.checks.push({ name, verdict, ...details });
  console.log(`${verdict.padEnd(14)} ${name}`);
}

const browser = await chromium.launch({ executablePath });
results.chromium = browser.version();

async function newPage({ viewport = { width: 390, height: 844 }, colorScheme = "light", reducedMotion = "reduce", intercept = false } = {}) {
  const context = await browser.newContext({ viewport, colorScheme, reducedMotion });
  const page = await context.newPage();
  const tag = `${viewport.width}x${viewport.height}`;
  page.on("console", (m) => m.type() === "error" && results.consoleErrors.push({ viewport: tag, text: m.text() }));
  page.on("pageerror", (e) => results.consoleErrors.push({ viewport: tag, text: String(e) }));
  const counter = { requests: 0 };
  // Every /api/guidance request is stopped in the browser. Unless this page intercepts on purpose,
  // that is a failure: the request is aborted and counted, so it still never reaches the server.
  await page.route("**/api/guidance", async (route) => {
    counter.requests++;
    if (!intercept) {
      results.guidanceRequestsToServer++; // counted as an attempt; aborted below, never sent
      return route.abort();
    }
    results.guidanceRequestsAnsweredInBrowser++;
    await new Promise((r) => setTimeout(r, intercept.delayMs));
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(intercept.body) });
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

// What has focus, and whether it shows a visible ring (outline, or the field's focus border).
const focused = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return { tag: "body" };
    const s = getComputedStyle(el);
    return {
      tag: el.tagName.toLowerCase(),
      id: el.id || null,
      text: (el.textContent || "").trim().slice(0, 60),
      value: "value" in el ? el.value : undefined,
      focusVisible: el.matches(":focus-visible"),
      outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`,
      ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2,
    };
  });

const heading = (page) => page.evaluate(() => document.querySelector("h1")?.textContent?.trim() ?? null);
const settle = (page) => page.waitForTimeout(350); // longer than the 280 ms slide

// ---------- 1. Keyboard only ----------
{
  const { context, page, counter } = await newPage();
  await open(page);
  const log = [];
  const tab = async (label) => {
    await page.keyboard.press("Tab");
    const f = await focused(page);
    log.push({ key: "Tab", expect: label, ...f });
    return f;
  };
  const press = async (key, label) => {
    await page.keyboard.press(key);
    await settle(page);
    const f = await focused(page);
    log.push({ key, expect: label, heading: await heading(page), ...f });
    return f;
  };

  const t1 = await tab("name field");
  const t2 = await tab("Next");
  const t3 = await tab("Skip this");
  const reachOk =
    t1.id === "helper" && t1.ring && t2.text === "Next" && t2.ring && t3.text === "Skip this" && t3.ring;
  await page.screenshot({ path: path.join(outDir, "keyboard-1-skip-focused.png") });

  // Back to the field with Shift+Tab, type a name, Enter.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.type("Maria");
  const enter = await press("Enter", "step 2 heading");
  const enterOk = enter.id === "step-heading" && (await heading(page)) === STEP2;
  const reminder = await page.evaluate(() => document.querySelector(".reminder p")?.textContent ?? null);
  await page.screenshot({ path: path.join(outDir, "keyboard-2-step2-heading.png") });

  // Step 2 tab order: box, Change, Get guidance, Back.
  const s1 = await tab("message box");
  const s2 = await tab("Change");
  const s3 = await tab("Get guidance");
  const s4 = await tab("Back");
  const step2Ok =
    s1.id === "msg" && s1.ring && s2.text === "Change" && s2.ring && s3.text === "Get guidance" && s3.ring && s4.text === "Back" && s4.ring;

  // Change: back to step 1 with the name kept and focus in the field.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  const change = await press("Enter", "name field, Maria kept");
  const changeOk = change.id === "helper" && change.value === "Maria" && (await heading(page)) === STEP1;
  await page.screenshot({ path: path.join(outDir, "keyboard-3-change-field.png") });

  // Enter again, then Back: step 1 with focus on its heading.
  await press("Enter", "step 2 heading");
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  const onBack = await focused(page);
  const back = await press("Enter", "step 1 heading");
  const backOk = onBack.text === "Back" && back.id === "step-heading" && (await heading(page)) === STEP1;
  const keptAfterBack = await page.inputValue("#helper");

  // Skip this from the keyboard: step 2 with no reminder, and the name cleared.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const onSkip = await focused(page);
  const skip = await press("Enter", "step 2 heading, no reminder");
  const skipReminder = await page.evaluate(() => document.querySelector(".reminder") !== null);
  const skipOk = onSkip.text === "Skip this" && skip.id === "step-heading" && (await heading(page)) === STEP2 && !skipReminder;

  const ok = reachOk && enterOk && reminder === "We'll remind you to talk to Maria." && step2Ok && changeOk && backOk && keptAfterBack === "Maria" && skipOk && counter.requests === 0;
  record("Keyboard only: Tab reaches name, Next, Skip this; Enter to step 2 with focus on heading; Change keeps Maria and focuses the field; Back to step 1 heading; Skip this", ok ? "VERIFIED" : "NOT VERIFIED", {
    parts: { reachOk, enterOk, reminder, step2Ok, changeOk, backOk, keptAfterBack, skipOk },
    guidanceRequests: counter.requests,
    log,
    screenshots: ["keyboard-1-skip-focused.png", "keyboard-2-step2-heading.png", "keyboard-3-change-field.png"],
  });
  await context.close();
}

// ---------- 2. Invalid helper name ----------
for (const name of ["Maria 555-0100", "J. R.", "<b>"]) {
  const { context, page, counter } = await newPage();
  await open(page);
  await page.fill("#helper", name);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await settle(page);
  const state = await page.evaluate(() => {
    const input = document.getElementById("helper");
    const err = document.getElementById("helper-error");
    return {
      ariaInvalid: input.getAttribute("aria-invalid"),
      describedBy: input.getAttribute("aria-describedby"),
      error: err?.textContent ?? null,
      focusId: document.activeElement?.id ?? null,
    };
  });
  const h = await heading(page);
  const file = `invalid-${name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}.png`;
  await page.screenshot({ path: path.join(outDir, file) });
  const ok =
    h === STEP1 && state.ariaInvalid === "true" && state.error === HELPER_ERROR && state.describedBy.includes("helper-error") && state.focusId === "helper" && counter.requests === 0;
  record(`Invalid helper "${name}": D1 error, aria-invalid, stays on step 1, no request`, ok ? "VERIFIED" : "NOT VERIFIED", {
    heading: h,
    ...state,
    guidanceRequests: counter.requests,
    screenshots: [file],
  });
  await context.close();
}

// ---------- 3. Empty paste ----------
for (const [label, typed] of [["empty", ""], ["spaces only", "   \n  "]]) {
  const { context, page, counter } = await newPage();
  await open(page);
  await page.getByRole("button", { name: "Skip this", exact: true }).click();
  await settle(page);
  if (typed) await page.fill("#msg", typed);
  await page.getByRole("button", { name: "Get guidance", exact: true }).click();
  await settle(page);
  const state = await page.evaluate(() => {
    const box = document.getElementById("msg");
    return {
      ariaInvalid: box.getAttribute("aria-invalid"),
      describedBy: box.getAttribute("aria-describedby"),
      error: document.getElementById("msg-error")?.textContent ?? null,
      focusId: document.activeElement?.id ?? null,
    };
  });
  const file = `empty-${label.replace(/ /g, "-")}.png`;
  await page.screenshot({ path: path.join(outDir, file) });
  const ok = state.error === EMPTY_ERROR && state.ariaInvalid === "true" && state.describedBy.includes("msg-error") && state.focusId === "msg" && counter.requests === 0;
  record(`Empty paste (${label}): error shown, box focused and aria-invalid, no request`, ok ? "VERIFIED" : "NOT VERIFIED", {
    ...state,
    guidanceRequests: counter.requests,
    screenshots: [file],
  });
  await context.close();
}

// ---------- 4. Motion ----------
const animations = (page) =>
  page.evaluate(() =>
    document.getAnimations().map((a) => ({
      type: a.constructor.name,
      name: a.animationName ?? a.transitionProperty ?? null,
      duration: a.effect?.getTiming().duration,
      easing: a.effect?.getTiming().easing,
      keyframes: a.effect?.getKeyframes().map((k) => ({ offset: k.offset, opacity: k.opacity, transform: k.transform })),
      target: a.effect?.target?.className ?? null,
    })),
  );
{
  const { context, page, counter } = await newPage({ reducedMotion: "no-preference" });
  await open(page);
  const onLoad = await animations(page);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const afterNext = await animations(page);
  await settle(page);
  const afterSettle = await animations(page);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  const afterBack = await animations(page);
  const slide = (list, name, dx) =>
    list.some(
      (a) => a.type === "CSSAnimation" && a.name === name && a.duration === 280 && a.target === "stage" && [`translateX(${dx}px)`, `translate(${dx}px)`].includes(a.keyframes?.[0]?.transform),
    );
  const ok = onLoad.length === 0 && slide(afterNext, "enter-fwd", 24) && afterSettle.length === 0 && slide(afterBack, "enter-back", -24) && counter.requests === 0;
  record("Motion: none on load; Next starts the 280 ms 24 px slide; nothing left running after it; Back slides the other way", ok ? "VERIFIED" : "NOT VERIFIED", {
    reducedMotion: "no-preference",
    onLoad,
    afterNext,
    afterSettle,
    afterBack,
  });
  await context.close();
}
{
  const { context, page, counter } = await newPage({ reducedMotion: "reduce" });
  await open(page);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const afterNext = await animations(page);
  await page.waitForTimeout(50);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  const afterBack = await animations(page);
  const ok = afterNext.length === 0 && afterBack.length === 0 && counter.requests === 0;
  record("Reduced motion: document.getAnimations() is empty after Next and after Back", ok ? "VERIFIED" : "NOT VERIFIED", {
    reducedMotion: "reduce",
    afterNext,
    afterBack,
  });
  await context.close();
}

// ---------- 5. Get guidance position with the USPS fixture ----------
for (const viewport of [
  { width: 390, height: 844 },
  { width: 375, height: 667 },
  { width: 320, height: 568 },
]) {
  for (const helper of ["Maria", ""]) {
    const { context, page, counter } = await newPage({ viewport });
    await open(page);
    if (helper) {
      await page.fill("#helper", helper);
      await page.getByRole("button", { name: "Next", exact: true }).click();
    } else await page.getByRole("button", { name: "Skip this", exact: true }).click();
    await settle(page);
    await page.focus("#msg");
    await page.keyboard.insertText(USPS); // what a paste puts in the box
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(100);
    const pos = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Get guidance");
      const r = btn.getBoundingClientRect();
      return { bottom: Math.round(r.bottom + scrollY), viewportHeight: innerHeight, boxHeight: Math.round(document.getElementById("msg").getBoundingClientRect().height) };
    });
    const vp = `${viewport.width}x${viewport.height}`;
    const file = `usps-${vp}-${helper ? "maria" : "skipped"}.png`;
    await page.screenshot({ path: path.join(outDir, file) });
    const ok = pos.bottom <= pos.viewportHeight && counter.requests === 0;
    record(`${vp}, ${helper ? "Maria named" : "helper skipped"}: Get guidance bottom ${pos.bottom} px inside the ${pos.viewportHeight} px first view after pasting the USPS fixture`, ok ? "VERIFIED" : "NOT VERIFIED", {
      ...pos,
      guidanceRequests: counter.requests,
      screenshots: [file],
    });
    await context.close();
  }
}

// ---------- 6. 18 px floor and no horizontal scroll ----------
const LAYOUTS = [
  { name: "320x568", viewport: { width: 320, height: 568 }, text: 100 },
  { name: "640x450", viewport: { width: 640, height: 450 }, text: 100 },
  { name: "390x844 200% text", viewport: { width: 390, height: 844 }, text: 200 },
  { name: "320x568 200% text", viewport: { width: 320, height: 568 }, text: 200 },
];
const SCREENS = [
  { name: "step 1", go: async () => {} },
  { name: "step 1 error", go: async (page) => { await page.fill("#helper", "Maria 555-0100"); await page.getByRole("button", { name: "Next", exact: true }).click(); } },
  { name: "step 2 Maria + USPS", go: async (page) => { await page.fill("#helper", "Maria"); await page.getByRole("button", { name: "Next", exact: true }).click(); await settle(page); await page.focus("#msg"); await page.keyboard.insertText(USPS); } },
  { name: "step 2 empty error", go: async (page) => { await page.getByRole("button", { name: "Skip this", exact: true }).click(); await settle(page); await page.getByRole("button", { name: "Get guidance", exact: true }).click(); } },
];
for (const layout of LAYOUTS) {
  for (const theme of ["light", "dark"]) {
    for (const screen of SCREENS) {
      const { context, page, counter } = await newPage({ viewport: layout.viewport, colorScheme: theme });
      await open(page);
      if (layout.text !== 100) await page.addStyleTag({ content: `html:root { font-size: ${layout.text}% !important; }` });
      await screen.go(page);
      await settle(page);
      await page.evaluate(() => scrollTo(0, 0));
      await page.addScriptTag({ path: measurePath });
      const m = await page.evaluate(() => window.__measure());
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll("main *")]
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60)),
      );
      const file = `layout-${layout.name.replace(/[ %]+/g, "-")}-${screen.name.replace(/[ +]+/g, "-")}-${theme}.png`.replace(/-+/g, "-");
      await page.screenshot({ path: path.join(outDir, file), fullPage: true });
      const floor = 18 * (layout.text / 100);
      const ok = m.minTextPx >= floor && !m.horizontalOverflow && offenders.length === 0 && m.failingContrast.length === 0 && counter.requests === 0;
      record(`${layout.name}, ${theme}, ${screen.name}: text ≥ ${floor} px, no horizontal scroll, contrast passes`, ok ? "VERIFIED" : "NOT VERIFIED", {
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

// ---------- 7. Static checking state (answered in the browser, never sent) ----------
{
  const body = {
    source: "fallback",
    reason: "ai_error",
    whatItIs: "We couldn't check this message just now. Until you can, treat it with care.",
    nextStep: "Don't reply, don't click any link, and don't send money or gift cards.",
    moreSteps: ["Show the message to Maria before you do anything."],
    helperLine: null,
    contacts: [],
  };
  const { context, page, counter } = await newPage({ reducedMotion: "no-preference", intercept: { delayMs: 1500, body } });
  await open(page);
  await page.fill("#helper", "Maria");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await settle(page);
  await page.focus("#msg");
  await page.keyboard.insertText(USPS);
  // Keyboard submit from the button, so focus is known.
  await page.focus("button.btn.primary");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const during = await page.evaluate(() => {
    const btn = document.querySelector("button.btn.primary");
    return {
      buttonText: btn.textContent.trim(),
      ariaDisabled: btn.getAttribute("aria-disabled"),
      focusOnButton: document.activeElement === btn,
      backDisabled: [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Back")?.getAttribute("aria-disabled"),
      boxReadOnly: document.getElementById("msg").readOnly,
      status: document.querySelector('[role="status"]')?.textContent ?? null,
      animations: document.getAnimations().filter((a) => a.animationName).map((a) => a.animationName),
    };
  });
  await page.screenshot({ path: path.join(outDir, "checking.png") });
  // A second press while checking must not send a second request.
  await page.keyboard.press("Enter");
  await page.waitForSelector("#answer", { timeout: 5000 });
  await page.waitForTimeout(100);
  const after = await page.evaluate(() => ({
    focusId: document.activeElement?.id ?? null,
    answerText: document.getElementById("answer")?.textContent?.slice(0, 120) ?? null,
  }));
  await page.screenshot({ path: path.join(outDir, "checking-answered-in-browser.png"), fullPage: true });
  const ok =
    during.buttonText === "Checking your message…" && during.ariaDisabled === "true" && during.focusOnButton && during.backDisabled === "true" && during.boxReadOnly && during.status === "Checking your message…" && during.animations.length === 0 &&
    counter.requests === 1 && after.focusId === "answer" && after.answerText.includes("We couldn't check this message just now.");
  record("Checking state: static \"Checking your message…\", button aria-disabled with focus kept, no animation, one request (answered in the browser), answer focused", ok ? "VERIFIED" : "NOT VERIFIED", {
    during,
    after,
    requestsAnsweredInBrowser: counter.requests,
    screenshots: ["checking.png", "checking-answered-in-browser.png"],
  });
  await context.close();
}

await browser.close();
results.finishedAt = new Date().toISOString();
writeFileSync(path.join(outDir, "results.json"), JSON.stringify(results, null, 2) + "\n");
const failed = results.checks.filter((c) => c.verdict !== "VERIFIED");
console.log(`\n${results.checks.length - failed.length} of ${results.checks.length} VERIFIED; console errors ${results.consoleErrors.length}; guidance requests that tried to leave the browser ${results.guidanceRequestsToServer}; answered in the browser ${results.guidanceRequestsAnsweredInBrowser}`);
process.exit(failed.length || results.consoleErrors.length || results.guidanceRequestsToServer ? 1 : 0);
