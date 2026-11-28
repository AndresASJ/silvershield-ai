# B7 checks: shell, Identity 3, Screen colors

Production: `https://silvershield-ai.vercel.app`, deployment `dpl_3x376XWZi2X9VajkSwpfjq3b9CQz` serving `8eceea0` (`production-deployment.json`).
Driver: `node scripts/browser/check-b7.mjs <url> <out>`, playwright-core with Playwright's cached Chromium 153.0.8010.12, headless, reduced motion emulated.
Gemini calls: 0. The driver counts requests to `/api/guidance`: 0.

| Check (plan B7) | Production | Evidence |
|---|---|---|
| Dark, reload: `data-theme` is `dark` at DOMContentLoaded before hydration and stays `dark` after | VERIFIED at 390x844 and 375x667 | `production/results.json` checks 1 and 8; `*-dark-reload-before-hydration.png`, `*-dark-reload-after-hydration.png` |
| Device setting, reload: follows emulated `prefers-color-scheme` and a live change; no `localStorage` key | VERIFIED at both sizes | checks 2 and 9; `*-device-dark-reload-before-hydration.png` |
| Storage blocked: device scheme on load, no console error, control still changes colors for the visit | VERIFIED at both sizes | checks 3 and 10; `*-storage-blocked-light.png` |
| Contrast of every text node ≥ 4.5:1 (≥ 3:1 large), both themes; nothing under 18 px; no horizontal scroll | VERIFIED at both sizes | checks 4, 6, 11, 13; `*-light.png`, `*-dark.png`, `*-header.png` |
| Teal brand beside low-risk green, both themes | MEASURED (no threshold in the plan) | checks 5, 7, 12, 14; `*-teal-vs-low-green.png` |
| Heading fallback forced to `"Trebuchet MS"` and to `sans-serif`, at 320 px and with 200% text: no horizontal scroll | VERIFIED (12 cases: 320x568, 390x844 at 200%, 320x568 at 200%; light and dark) | checks 15–26; `fallback-*.png` |
| Tab icon | VERIFIED: `<link rel="icon">` serves `image/svg+xml`, `/favicon.ico` is 404 | check 27; `tab-icon.png` |

Console errors across all 27 checks: 0. Local run against `next start` on the same commit: 27 of 27 (`local/results.json`).

## First paint (stop rule)

The driver delays the app's JavaScript chunks by 2.5 s on reload, so the screenshots taken at 600 ms show what the browser paints before React loads. With Dark stored and the device emulated light, the recorder saw `data-theme="dark"` and paper `#121a1d` when `<body>` was inserted (83 ms) and at DOMContentLoaded (85 ms), with React not yet attached. The screenshots show the dark page with the Dark pill highlighted. No flash of the wrong theme, so the stop rule doesn't fire.

## Measured, not pass/fail

- Teal against low-risk green has almost no luminance difference: 1.15:1 in light (`#155e63` vs `#2d6a3e`) and 1.04:1 in dark (`#86d0cc` vs `#84d09a`). They differ by hue only, and in dark the two are close. The U5 README named this cost when Andres chose Identity 3; the answer screen (B9) says "Low risk." in words, so color is never the only signal.
- Logo shapes (exempt from SC 1.4.11): tile 6.93:1 light, 10:1 dark against the page; the back bubble 1.76:1 light, 3.66:1 dark against the page (it sits on the tile, so the page ratio is informational).

## Limits

- Chromium only. Safari, Firefox and real Android or Windows fonts are NOT VERIFIED; the fallbacks are forced stacks in Chromium on macOS.
- 200% text is emulated by setting the root font size to 200%, not browser zoom.
- At 320 px with 200% text (an extra case beyond the plan) long words break mid-word ("Secon d Look", "messag e") rather than scroll sideways.
- `measure.js` ignores element opacity, so the disabled skeleton **Get guidance** button (opacity 0.6) is measured at full opacity. Disabled controls are exempt from SC 1.4.3, and B8 replaces that button.
- On reload Chromium restores the checked radio from form state before hydration; the highlighted pill is driven by `data-theme`, so it is right either way.
- The 300 ms color fade after a tap is not exercised: every context runs with reduced motion, which turns it off.
- The page body is still the B1 skeleton form, restyled with the tokens. B8 replaces it.
