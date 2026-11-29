# B11 checks: baseline on production (G3)

Production: `https://silvershield-ai.vercel.app`, deployment `dpl_HnKRSnT8KkA2M9gJNwF7V169Ye4c` (Ready, serving `bdfa884`; `production-deployment.json`). No app code changed in B11.

## Result

G3 is met: P1 to P6 are VERIFIED on production. P7 and W are VERIFIED in the browser and fixture runs. The real-phone checks are NOT VERIFIED yet (they need a physical phone), so B11 is not done and the extras gate stays shut.

| Check | Verdict | Evidence |
|---|---|---|
| P2 P3 P4 P5 P6 W, full fixture run | VERIFIED | `fixtures/runs/b11-production.json`; `check-fixtures-b11-production.log` |
| P1 fresh profile, named and skipped | VERIFIED (2 screens each) | `production/results.json` (predicate P1); `production/p1/*.png` |
| P7 axe, 9 screens x light and dark | VERIFIED, 0 violations | `production/results.json`; `production/p7/axe-*.png` |
| P7 18 px floor, contrast, no sideways scroll at 390x844, 320x568, 320x568 with 200% text | VERIFIED (54) | `production/p7/layout-*.png` |
| P7 keyboard: every control reached by Tab with a visible ring, 9 screens x 2 themes; arrows and Enter operate Screen colors, Next, Back, Skip this, Get guidance, Check another message | VERIFIED (19) | `production/p7/keyboard-*.png` |
| Real phone: paste with the keyboard open, Get guidance reachable | NOT VERIFIED | pending; `docs/checks/device/` |
| Real phone: teal brand and low-risk green look different | NOT VERIFIED | same |

## Full fixture run

- Quiet window: no POST from this IP from 2026-11-29T00:36:51Z (fresh window; the last known request was a forced timeout near 00:33Z).
- Run: 00:47:01Z to 00:48:56Z, `node scripts/check-fixtures.ts https://silvershield-ai.vercel.app --label b11-production`, exit 0.
- 24 requests: 19 fixtures (19 Gemini calls) and 5 forced fallbacks (timeout, rate_limited, ai_error, bad_output, region). All inside one 600 s window, under the 30-per-IP edge limit, which stayed on.
- 19 of 19 answers came back at their expected risk; `new-number-text` came back medium. 16 of 16 scam answers named a vetted contact. 0 of 19 repeated a number or link from the message. Slowest AI answer 2628 ms.

## Browser checks

Driver: `node scripts/browser/check-b11.mjs <url> <out>`, playwright-core with Playwright's cached Chromium, headless, axe-core 4.14.1 from `node_modules` (present through `eslint-config-next`; not added to `package.json` so no deploy happened mid-check).

Every answer was replayed in the browser from B9's saved production responses (`docs/checks/b9/production/responses/`: fresh high, medium, low; forced timeout and region). 51 guidance requests were answered in the browser, 0 left it, 0 Gemini calls. Console errors: 0. 93 of 93 checks VERIFIED.

The first full pass of this script got 89 of 93. The 4 misses were the keyboard check on the two error screens: the app puts focus on the field with the error, and the script's Tab loop started after that field and stopped at the end of the page, so the field never came round. The loop now wraps once through the page start. That earlier output folder was deleted before the rerun; its log line is quoted here rather than kept.

## Gemini calls: 19 of 21

19 in the full run, 0 in the browser checks. Up to 2 remain for the phone check.

## Limits

- Chromium only. Safari, Firefox and a real phone are NOT VERIFIED until the device check.
- 200% text is emulated by the root font size, as in B7 to B9.
- The keyboard check proves reach, ring and Enter or arrow operation; it doesn't judge whether the ring is easy to see for a given eye.
- None of this run's three low answers says "safe". The B9 low answer did, against voice rule 6; that concern stays open for B13.
