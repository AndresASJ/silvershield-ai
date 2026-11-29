# B9 checks: compact answer A and the client fallback

Production: `https://silvershield-ai.vercel.app`, deployment `dpl_8gBVoeXqCu64q8QeNW6EB9mwNWQX` serving `0702210` (`production-deployment.json`; the served CSS holds `@keyframes enter-answer`).
Driver: `node scripts/browser/check-b9.mjs <url> <out> [--fresh]`, playwright-core with Playwright's cached Chromium 153.0.8010.12, headless.

## Gemini calls: 3

`--fresh` sent one real request each and saved the response as it arrived (`production/responses/<id>.json`). It refuses to resend a saved case.

| Fixture | Returned | Status, time | Response |
|---|---|---|---|
| `grandparent-call-described` | high, `family_emergency` | 200, 1168 ms | `production/responses/grandparent-call-described.json` |
| `new-number-text` | medium, `family_emergency` | 200, 4647 ms | `production/responses/new-number-text.json` |
| `pharmacy-ready-text` | low, `not_a_scam` | 200, 1301 ms | `production/responses/pharmacy-ready-text.json` |

`new-number-text` came back medium on production this time (B6 saw high there). So every medium check below replays this fresh production answer; the saved B6 medium runs weren't needed.

Every other check costs 0 calls: answers are replayed in the browser from the three fresh responses (each result names its replay source), forced fallbacks reach the server with `x-second-look-test-failure`, which skips Gemini, and client failures are made in the browser. Unexpected requests: 0.

## Results

| Check (plan B9) | Production | Evidence |
|---|---|---|
| Fresh answers at 390x844: heading matches the returned risk, focus on it, `enter-answer` 240 ms from opacity 0.2 to 1 with no transform, next step's bottom inside the first view | VERIFIED (3): high 518 px, medium 581 px, low 550 px of 844 | `production/results-fresh.json`; `fresh-*.png` |
| Same, replayed from the fresh responses at 390x844 and 375x667 | VERIFIED (6, replays): high 518, medium 581, low 618 px of 667 at 375x667 | `production/results.json` checks 1–6; `answer-*.png` |
| Low risk named in words: "Low risk. This looks like a normal message." | VERIFIED | fresh pharmacy check; `fresh-pharmacy-ready-text-390x844.png` |
| Reduced motion: no animation starts on the answer | VERIFIED (replay) | check 7 |
| Forced timeout (test header): "We couldn't check this message just now.", no High, Medium or Low anywhere on the page, AARP 877-908-3360 as plain text (no link), no "What it is" | VERIFIED | check 8; `production/responses/forced-timeout.json`; `forced-timeout.png` |
| Forced region (test header): "We couldn't check this message here." / "Second Look can't check messages sent from your country yet.", no contacts, no "try again", no risk word | VERIFIED | check 9; `production/responses/forced-region.json`; `forced-region.png` |
| Client fallback: 429 with an HTML body, aborted request, 200 with `{}`: fallback heading, "Show the message to Maria…", AARP line, no risk word, no error page, focus on the heading | VERIFIED (3) | checks 10–12; `client-fallback-*.png` |
| Check another message (keyboard): back to "What happened?" with focus, box empty, "We'll remind you to talk to Maria." | VERIFIED (replay) | check 13; `check-another.png` |
| B8 layout on the answer screens: text ≥ 18 px (36 px at 200%), no horizontal scroll, contrast passes; 320x568, 640x450, 390x844 and 320x568 at 200% text; light and dark; high, medium, low, fallback, region | VERIFIED (40, replays) | checks 14–53; `layout-*.png` |

53 of 53 replay and forced checks, 3 of 3 fresh. Console errors: 0. Chromium logged 2 expected "Failed to load resource" lines for the 429 and the aborted request (`expectedNetworkErrors`). Local run against `next start` on the same code, replaying saved B4 and B6 answers: 53 of 53 (`local/results.json`).

## What the first local run changed

- The first local build served stale CSS from the build cache, without the fade or the answer styles, and 6 answer checks failed on the missing animation. A clean `.next` rebuild fixed it; production's CSS was checked for `enter-answer` before any fresh call.

## Limits

- Chromium only. Safari, Firefox and a real phone are NOT VERIFIED (B11).
- 200% text is emulated by the root font size. At 320 px with 200% text long words break mid-word ("Medi um", "Commiss ion"), as B7 and B8 recorded; nothing scrolls sideways.
- The fresh low answer's "What it is" says "The main sign that it is safe is…". voice.md rule 6 says never "safe"; the heading stays "Low risk" and P3 only checks scam fixtures. Model wording, outside B9; left for B11's wording pass.
- The 15 s client timeout wasn't forced in a check; the aborted request covers the same code path.
