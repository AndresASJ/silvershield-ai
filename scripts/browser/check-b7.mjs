// B7 browser checks (docs/plan.md, B7 Verification): theme before hydration, Device setting,
// blocked storage, text contrast in both themes, teal versus low-risk green, heading fallbacks.
// Sends no guidance request, so it makes no Gemini call.
//
//   node scripts/browser/check-b7.mjs <base-url> <out-dir>
//
// Needs playwright-core and a Chromium build, neither of which is an app dependency:
//   PLAYWRIGHT_CORE  folder of an installed playwright-core (default /tmp/ss-b7/node_modules/playwright-core)
//   CHROMIUM         Chromium executable (default: Playwright's cached chromium-1243)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const [base, outDir] = process.argv.slice(2);
if (!base || !outDir) {
  console.error("usage: node scripts/browser/check-b7.mjs <base-url> <out-dir>");
  process.exit(2);
}
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "/tmp/ss-b7/node_modules/playwright-core");
const executablePath =
  process.env.CHROMIUM ??
  path.join(homedir(), "Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const measurePath = path.join(path.dirname(new URL(import.meta.url).pathname), "measure.js");
mkdirSync(outDir, { recursive: true });

const KEY = "second-look-colors";
const PAPER = { light: "#f4f7f6", dark: "#121a1d" };
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 375, height: 667 },
];
const results = { base, startedAt: new Date().toISOString(), chromium: null, checks: [], consoleErrors: [], guidanceRequests: 0 };

// Records the theme at points before React hydrates. "hydrated" is true once React has attached
// its fiber to <main>.
const RECORDER = `
  window.__b7 = [];
  (function () {
    var snap = function (when) {
      var r = document.documentElement, m = document.querySelector("main");
      window.__b7.push({
        when: when,
        dataTheme: r.getAttribute("data-theme"),
        paper: document.body ? getComputedStyle(document.body).backgroundColor : null,
        hydrated: !!(m && Object.keys(m).some(function (k) { return k.indexOf("__react") === 0; })),
        t: Math.round(performance.now())
      });
    };
    new MutationObserver(function (list, obs) {
      if (document.body) { snap("bodyInserted"); obs.disconnect(); }
    }).observe(document, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", function () { snap("DOMContentLoaded"); });
  })();
`;

const BLOCK_STORAGE = `
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    get: function () { throw new DOMException("The operation is insecure.", "SecurityError"); }
  });
`;

function record(name, verdict, details) {
  results.checks.push({ name, verdict, ...details });
  console.log(`${verdict.padEnd(14)} ${name}`);
}

const browser = await chromium.launch({ executablePath });
results.chromium = browser.version();

async function newPage({ viewport, colorScheme, init = [] }) {
  const context = await browser.newContext({ viewport, colorScheme, reducedMotion: "reduce" });
  for (const script of [RECORDER, ...init]) await context.addInitScript(script);
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && results.consoleErrors.push({ viewport: `${viewport.width}x${viewport.height}`, text: m.text() }));
  page.on("pageerror", (e) => results.consoleErrors.push({ viewport: `${viewport.width}x${viewport.height}`, text: String(e) }));
  page.on("request", (r) => r.url().includes("/api/guidance") && results.guidanceRequests++);
  return { context, page };
}

async function hydrated(page) {
  await page.waitForFunction(() => {
    const m = document.querySelector("main");
    return m && Object.keys(m).some((k) => k.startsWith("__react"));
  });
  await page.waitForLoadState("networkidle");
}

const state = (page) =>
  page.evaluate((key) => {
    let stored;
    try {
      stored = localStorage.getItem(key);
    } catch (e) {
      stored = `throws ${e.name}`;
    }
    const hex = (c) => "#" + (c.match(/\d+/g) || []).slice(0, 3).map((v) => Number(v).toString(16).padStart(2, "0")).join("");
    return {
      dataTheme: document.documentElement.getAttribute("data-theme"),
      paper: hex(getComputedStyle(document.body).backgroundColor),
      stored,
      checked: document.querySelector('input[name="screen-colors"]:checked')?.value ?? null,
      highlighted: [...document.querySelectorAll('input[name="screen-colors"]')].find((i) => getComputedStyle(i.nextElementSibling).borderColor === getComputedStyle(i.nextElementSibling).backgroundColor)?.value ?? null,
      events: window.__b7,
    };
  }, KEY);

const pick = async (page, label) => {
  await page.getByText(label, { exact: true }).click();
  await page.waitForTimeout(400); // the 300 ms color fade is off under reduced motion; wait anyway
};

// Delay the app's JavaScript so a screenshot shows what the browser paints before hydration.
async function delayScripts(page, ms) {
  await page.route(/\/_next\/static\/chunks\/.*\.js/, async (route) => {
    await new Promise((r) => setTimeout(r, ms));
    await route.continue();
  });
}

const hexOf = (rgb) => "#" + (rgb.match(/\d+/g) || []).slice(0, 3).map((v) => Number(v).toString(16).padStart(2, "0")).join("");

for (const viewport of VIEWPORTS) {
  const vp = `${viewport.width}x${viewport.height}`;

  // ---------- 1. Dark survives a reload, set before hydration ----------
  {
    const { context, page } = await newPage({ viewport, colorScheme: "light" });
    await page.goto(base);
    await hydrated(page);
    await pick(page, "Dark");
    const afterPick = await state(page);
    await page.evaluate(() => scrollTo(0, 0));
    await delayScripts(page, 2500);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    const prePaint = await state(page);
    await page.screenshot({ path: path.join(outDir, `${vp}-dark-reload-before-hydration.png`) });
    await hydrated(page);
    await page.unroute(/\/_next\/static\/chunks\/.*\.js/);
    const after = await state(page);
    await page.screenshot({ path: path.join(outDir, `${vp}-dark-reload-after-hydration.png`), fullPage: true });
    const dcl = prePaint.events.find((e) => e.when === "DOMContentLoaded");
    const body = prePaint.events.find((e) => e.when === "bodyInserted");
    const ok =
      afterPick.stored === "dark" &&
      dcl?.dataTheme === "dark" && dcl.hydrated === false && hexOf(dcl.paper) === PAPER.dark &&
      body?.dataTheme === "dark" &&
      prePaint.events.every((e) => !e.hydrated) && prePaint.paper === PAPER.dark &&
      prePaint.highlighted === "dark" && after.highlighted === "dark" &&
      after.dataTheme === "dark" && after.paper === PAPER.dark && after.checked === "dark";
    record(`${vp} Dark, reload: dark at DOMContentLoaded before hydration (Dark pill highlighted), still dark after`, ok ? "VERIFIED" : "NOT VERIFIED", {
      emulatedDevice: "light",
      afterPick,
      beforeHydration: prePaint,
      afterHydration: { dataTheme: after.dataTheme, paper: after.paper, checked: after.checked, highlighted: after.highlighted, stored: after.stored },
      screenshots: [`${vp}-dark-reload-before-hydration.png`, `${vp}-dark-reload-after-hydration.png`],
    });

    // ---------- 2. Device setting: follows the device on reload and live ----------
    await pick(page, "Device setting");
    const afterDevice = await state(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await page.evaluate(() => scrollTo(0, 0));
    await delayScripts(page, 2500);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    const devPre = await state(page);
    await page.screenshot({ path: path.join(outDir, `${vp}-device-dark-reload-before-hydration.png`) });
    await hydrated(page);
    await page.unroute(/\/_next\/static\/chunks\/.*\.js/);
    const devAfter = await state(page);
    await page.emulateMedia({ colorScheme: "light" });
    await page.waitForTimeout(200);
    const liveLight = await state(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForTimeout(200);
    const liveDark = await state(page);
    const devDcl = devPre.events.find((e) => e.when === "DOMContentLoaded");
    const ok2 =
      afterDevice.stored === null && afterDevice.dataTheme === null &&
      devDcl?.hydrated === false && hexOf(devDcl.paper) === PAPER.dark &&
      devPre.highlighted === "device" &&
      devAfter.paper === PAPER.dark && devAfter.stored === null && devAfter.dataTheme === null && devAfter.checked === "device" &&
      liveLight.paper === PAPER.light && liveDark.paper === PAPER.dark;
    record(`${vp} Device setting, reload: follows emulated prefers-color-scheme and a live change; no storage key`, ok2 ? "VERIFIED" : "NOT VERIFIED", {
      afterPickingDevice: afterDevice,
      reloadDeviceDark: { beforeHydration: devPre, afterHydration: devAfter },
      liveChangeToLight: { paper: liveLight.paper, dataTheme: liveLight.dataTheme },
      liveChangeBackToDark: { paper: liveDark.paper, dataTheme: liveDark.dataTheme },
      screenshots: [`${vp}-device-dark-reload-before-hydration.png`],
    });
    await context.close();
  }

  // ---------- 3. Storage blocked ----------
  {
    const errorsBefore = results.consoleErrors.length;
    const { context, page } = await newPage({ viewport, colorScheme: "dark", init: [BLOCK_STORAGE] });
    await page.goto(base);
    await hydrated(page);
    const loaded = await state(page);
    await pick(page, "Light");
    const light = await state(page);
    await page.screenshot({ path: path.join(outDir, `${vp}-storage-blocked-light.png`) });
    await pick(page, "Dark");
    const dark = await state(page);
    await page.emulateMedia({ colorScheme: "light" });
    await pick(page, "Device setting");
    const device = await state(page);
    const errors = results.consoleErrors.slice(errorsBefore);
    const ok =
      String(loaded.stored).startsWith("throws") && loaded.paper === PAPER.dark && loaded.dataTheme === null && loaded.checked === "device" &&
      light.paper === PAPER.light && light.checked === "light" &&
      dark.paper === PAPER.dark && dark.checked === "dark" &&
      device.paper === PAPER.light && device.dataTheme === null && device.checked === "device" &&
      errors.length === 0;
    record(`${vp} Storage blocked: loads in the device scheme, no console error, control still works`, ok ? "VERIFIED" : "NOT VERIFIED", {
      loadedDeviceDark: loaded,
      pickedLight: { paper: light.paper, dataTheme: light.dataTheme, checked: light.checked },
      pickedDark: { paper: dark.paper, dataTheme: dark.dataTheme, checked: dark.checked },
      pickedDeviceWithDeviceLight: { paper: device.paper, dataTheme: device.dataTheme, checked: device.checked },
      consoleErrors: errors,
      screenshots: [`${vp}-storage-blocked-light.png`],
    });
    await context.close();
  }

  // ---------- 4 and 5. Contrast in both themes; teal versus low-risk green ----------
  for (const theme of ["light", "dark"]) {
    const { context, page } = await newPage({ viewport, colorScheme: "light" });
    await page.goto(base);
    await hydrated(page);
    await pick(page, theme === "dark" ? "Dark" : "Light");
    await page.addScriptTag({ path: measurePath });
    const m = await page.evaluate(() => window.__measure());
    await page.screenshot({ path: path.join(outDir, `${vp}-${theme}.png`), fullPage: true });
    await page.screenshot({ path: path.join(outDir, `${vp}-${theme}-header.png`), clip: { x: 0, y: 0, width: viewport.width, height: 90 } });
    record(`${vp} ${theme}: every text node at least 4.5:1 (3:1 large); nothing under 18 px; no horizontal scroll`, m.failingContrast.length === 0 && m.minTextPx >= 18 && !m.horizontalOverflow ? "VERIFIED" : "NOT VERIFIED", {
      measure: m,
      screenshots: [`${vp}-${theme}.png`, `${vp}-${theme}-header.png`],
    });

    // Driver-injected sample, not app UI: the brand teal beside the low-risk band and edge,
    // drawn with the page's own tokens so both themes are measured.
    const swatch = await page.evaluate(() => {
      const box = document.createElement("div");
      box.id = "b7-swatch";
      box.style.cssText = "display:flex;flex-wrap:wrap;gap:0.5rem;margin:0 0 1rem";
      box.innerHTML = `
        <span class="b7-brand" style="background:var(--brand);color:var(--on-brand);padding:0.5rem 0.75rem;border-radius:0.5rem;font-weight:650">Brand teal</span>
        <span class="tone-low b7-band" style="background:var(--low-bg);border-left:8px solid var(--low-edge);padding:0.5rem 0.75rem;border-radius:0.5rem;font-weight:650">Low risk.</span>
        <span class="b7-edge" style="background:var(--low-edge);color:var(--on-edge);padding:0.5rem 0.75rem;border-radius:0.5rem;font-weight:650">Low edge</span>`;
      document.querySelector("header.top").after(box);
      const cs = (sel, prop) => getComputedStyle(document.querySelector(sel))[prop];
      const brand = cs(".b7-brand", "backgroundColor");
      const lowEdge = cs(".b7-edge", "backgroundColor");
      const lowBg = cs(".b7-band", "backgroundColor");
      const paper = getComputedStyle(document.body).backgroundColor;
      return {
        brand: window.__hex(brand),
        lowEdge: window.__hex(lowEdge),
        lowBg: window.__hex(lowBg),
        paper: window.__hex(paper),
        brandVsLowEdge: window.__contrast(brand, lowEdge),
        brandVsLowBg: window.__contrast(brand, lowBg),
        brandVsPaper: window.__contrast(brand, paper),
        lowEdgeVsPaper: window.__contrast(lowEdge, paper),
      };
    });
    await page.locator("#b7-swatch").screenshot({ path: path.join(outDir, `${vp}-${theme}-teal-vs-low-green.png`) });
    record(`${vp} ${theme}: teal brand and low-risk green side by side (measured; judged from the screenshot)`, "MEASURED", {
      swatch,
      note: "Driver-injected sample using the page's tokens. Ratios between two hues show luminance difference only; hue difference is judged from the screenshot.",
      screenshots: [`${vp}-${theme}-teal-vs-low-green.png`],
    });
    await context.close();
  }
}

// ---------- 6. Heading fallbacks at 320 px and 200% text ----------
const STACKS = { trebuchet: '"Trebuchet MS"', "sans-serif": "sans-serif" };
const CASES = [
  { name: "320px", viewport: { width: 320, height: 568 }, text: 100 },
  { name: "390px-200pct", viewport: { width: 390, height: 844 }, text: 200 },
  { name: "320px-200pct", viewport: { width: 320, height: 568 }, text: 200 },
];
for (const [stackName, stack] of Object.entries(STACKS)) {
  for (const c of CASES) {
    for (const theme of ["light", "dark"]) {
      const { context, page } = await newPage({ viewport: c.viewport, colorScheme: theme });
      await page.goto(base);
      await hydrated(page);
      await page.addStyleTag({ content: `html:root { --display: ${stack} !important; font-size: ${c.text}% !important; }` });
      await page.addScriptTag({ path: measurePath });
      await page.waitForTimeout(100);
      const m = await page.evaluate(() => window.__measure());
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll("main *")]
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60)),
      );
      const headingFont = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).fontFamily);
      const file = `fallback-${stackName}-${c.name}-${theme}.png`;
      await page.screenshot({ path: path.join(outDir, file), fullPage: true });
      record(`Heading fallback ${stackName}, ${c.name} (${c.viewport.width}x${c.viewport.height}, ${c.text}% text), ${theme}: no horizontal scroll`, !m.horizontalOverflow && offenders.length === 0 ? "VERIFIED" : "NOT VERIFIED", {
        headingFont,
        rootFontPx: m.rootFontPx,
        scrollWidth: m.scrollWidth,
        clientWidth: m.clientWidth,
        offenders,
        failingContrast: m.failingContrast.length,
        screenshots: [file],
      });
      await context.close();
    }
  }
}

// ---------- 7. Tab icon ----------
{
  const { context, page } = await newPage({ viewport: { width: 390, height: 844 }, colorScheme: "light" });
  await page.goto(base);
  const href = await page.evaluate(() => document.querySelector('link[rel="icon"]')?.getAttribute("href"));
  const iconUrl = new URL(href ?? "/icon.svg", base).toString();
  const res = await page.request.get(iconUrl);
  const favicon = await page.request.get(new URL("/favicon.ico", base).toString());
  const img = (n) => `<img src="${iconUrl}" width="${n}" height="${n}" style="vertical-align:bottom;margin-right:16px">`;
  const sheet = `<body style="margin:0;padding:12px;background:#fff">${img(16)}${img(32)}${img(64)}<span style="display:inline-block;background:#202124;padding:8px 0 8px 8px">${img(16)}${img(32)}</span></body>`;
  const sheetUrl = new URL("/__b7-icon-sheet", base).toString();
  await page.route(sheetUrl, (route) => route.fulfill({ contentType: "text/html", body: sheet }));
  await page.goto(sheetUrl);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
  const iconsLoaded = await page.evaluate(() => [...document.images].map((i) => i.naturalWidth));
  await page.screenshot({ path: path.join(outDir, "tab-icon.png"), clip: { x: 0, y: 0, width: 300, height: 90 } });
  const ok = res.status() === 200 && (res.headers()["content-type"] ?? "").includes("image/svg+xml") && favicon.status() === 404;
  record("Tab icon: <link rel=icon> serves the teal tile SVG; the default favicon.ico is gone", ok ? "VERIFIED" : "NOT VERIFIED", {
    href,
    status: res.status(),
    contentType: res.headers()["content-type"],
    faviconIcoStatus: favicon.status(),
    iconsLoaded,
    screenshots: ["tab-icon.png"],
  });
  await context.close();
}

await browser.close();
results.finishedAt = new Date().toISOString();
const failed = results.checks.filter((c) => c.verdict === "NOT VERIFIED").length;
results.summary = { checks: results.checks.length, notVerified: failed, consoleErrors: results.consoleErrors.length, guidanceRequests: results.guidanceRequests };
writeFileSync(path.join(outDir, "results.json"), JSON.stringify(results, null, 2) + "\n");
console.log(JSON.stringify(results.summary));
process.exit(failed || results.consoleErrors.length || results.guidanceRequests ? 1 : 0);
