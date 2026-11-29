# B8 checks: onboarding B and the paste screen

Production: `https://silvershield-ai.vercel.app`, deployment `dpl_8Ejzgp8BKNum88m7nMJtSyMSaCUq` serving `bf77438` (`production-deployment.json`).
Driver: `node scripts/browser/check-b8.mjs <url> <out>`, playwright-core with Playwright's cached Chromium 153.0.8010.12, headless.
Gemini calls: 0. The driver stops every `/api/guidance` request inside the browser. Requests that tried to leave it: 0. The checking-state check sends one request, which the browser answers with a fixed fallback body.

| Check (plan B8) | Production | Evidence |
|---|---|---|
| Keyboard only: Tab reaches the name field, Next, Skip this, each with a visible focus ring; Enter moves to step 2 with focus on "What happened?"; Change returns with "Maria" kept and focus in the field; Back returns to step 1 with focus on its heading; Skip this from the keyboard reaches step 2 with no reminder | VERIFIED | `production/results.json` check 1 (step-by-step `log`); `keyboard-*.png` |
| `Maria 555-0100` shows "Use just a first name, like Maria." with `aria-invalid="true"`, the error in `aria-describedby`, focus in the field, no request. Also `J. R.` and `<b>` | VERIFIED (3 names) | checks 2–4; `invalid-*.png` |
| Empty submit shows "Paste the message, or tell us what happened, first.", focuses the box (`aria-invalid="true"`), no request. Also spaces only | VERIFIED (2 cases) | checks 5–6; `empty-*.png` |
| Motion: nothing on load; after Next, `document.getAnimations()` holds `enter-fwd`, 280 ms, from `translate(24px)` and opacity 0 on `.stage`; nothing running after it; Back runs `enter-back` from -24 px | VERIFIED | check 7 |
| Reduced motion: `document.getAnimations()` empty after Next and after Back | VERIFIED | check 8 |
| Get guidance bottom edge inside the first view after pasting the USPS fixture | VERIFIED: 619 px at 390x844 and 375x667 (U5 measured 619 px), 558 px at 320x568, Maria named; 532 / 532 / 471 px with the helper skipped | checks 9–14; `usps-*.png` |
| Text never below 18 px (36 px at 200%), no horizontal scroll, text contrast passes: 320x568, 640x450, 390x844 and 320x568 at 200% text; light and dark; step 1, step 1 with the name error, step 2 with Maria and the USPS text, step 2 with the empty error | VERIFIED (32 cases) | checks 15–46; `layout-*.png` |
| Static checking state: "Checking your message…" on the button, `aria-disabled`, focus stays on it, Back disabled, box read-only, a `role="status"` line, no animation; a second Enter sends nothing; the answer gets focus | VERIFIED (answered in the browser, not by the server) | check 47; `checking.png`, `checking-answered-in-browser.png` |

Console errors across all 47 checks: 0. Local run against `next start` on the same code: 47 of 47 (`local/results.json`).

## What the first local run changed

- At 320x568 the USPS text grew the box to 307 px and pushed Get guidance to 681 px (Maria) and 594 px (skipped). U5 never measured this phone with the paste. The box now stops growing at `100svh - 24rem` and scrolls inside: 184 px tall, button at 558 px. The two larger phones are unchanged.
- At 320 px with 200% text, Change overflowed the reminder row (scroll width 366 px). The row now wraps, with the sentence shrinking first so Change stays on its line at normal sizes.

## Limits

- Chromium only. Safari, Firefox and a real phone are NOT VERIFIED; the real paste with the keyboard open is B11's device check.
- 200% text is emulated by setting the root font size to 200%, not browser zoom. At 320 px with 200% text long words break mid-word ("happene d?"), as B7 recorded.
- The USPS fixture `package-redelivery-text` is 213 characters; the plan says 214. It is the same text U5 used, and U5's 619 px reproduces.
- The checking-state check never reaches the server: the answer comes from `page.route`. A real submission on production is B9's job (budgeted there).
- While checking, the button is drawn at 75% opacity. `measure.js` ignores opacity, so its contrast isn't measured in that state; aria-disabled controls are exempt from SC 1.4.3.
- The answer screen is still the skeleton card with a Back button. B9 replaces it.
