# B13 code review response

## B13-S1: accept, minor

- **Finding:** A low-risk answer can call the checked message safe.
- **Source:** `src/lib/get-guidance.ts`, `SYSTEM_INSTRUCTION` describes `whatItIs` but omits voice rule 6 for low-risk wording.
- **Evidence:** The reviewer replayed the saved B9 pharmacy answer through the current `POST` and installed SDK with provider traffic intercepted. The endpoint returned HTTP 200 and `source: "ai"`; W passed and the answer said, "The main sign that it is safe is that it asks for no money, passwords, or personal details." The production page displayed the same sentence under the Low risk heading. No fresh Gemini calls were made. See [`backend-results.json`](../../checks/b13/review-probes/backend-results.json).
- **Root cause:** The prompt limits what the description may claim about the sender, but does not carry the low-risk wording rule from `docs/kb/voice.md`. The existing guard checks contact-like text, not certainty. W had no expectation against this phrase.
- **Fix:** Added a low-risk `whatItIs` instruction to use "looks like a normal message," include a way to check, and avoid describing the message as "safe" or "100% safe." The `pharmacy-ready-text` fixture now uses the existing `expect.avoids` check for `is safe`, `it's safe` and `100%`. No response, privacy or contact-guard behavior changed.
- **Local regression:** `docs/checks/b13/author/wording-regression-after-prompt.json` grades the saved B9 answer as W `FAIL` with the single miss `says "is safe", which the message doesn't`. A cautious low answer passes. `Keep your account safe by contacting the pharmacy with a number you already trust.` also passes, so the check does not ban the word "safe" by itself. The run made zero external requests and zero fresh Gemini calls.

## Submission scope

E1 and E2 were cut from this submission. The README, plan, vision, U6 outcome and KB index now mark both as future work; the original U6 ranking and acceptance criteria remain intact. The B13 build path contains only baseline work, review and final checks.

## Production verification (partial)

- Vercel reports `READY` for `dpl_DSGcgqTQhjT9PCg54qXTpMLn3J74`, built from `f1455cb5ec9743e87cee8855f66314a0edb57ee7`. `silvershield-ai.vercel.app` aliases this deployment; see [`tested-binding.json`](../../checks/b13/tested-binding.json).
- The first focused run against the unique deployment URL returned HTTP 401 for all four fixture requests and five forced requests. The host is protected; none reached the application. See `docs/checks/b13/author/production-fixtures.log` and `fixtures/runs/b13-s1-production-after-fix.json`.
- The focused run against the confirmed production alias returned AI replies for three of four messages; all three passed W. The pharmacy request returned the existing timeout fallback after 8,124 ms. All five forced P6 checks passed. P3/P4/P6/W are VERIFIED; P2 is NOT VERIFIED; P5 is INCONCLUSIVE because the subset omitted injection fixtures. The checker exited 1. See `docs/checks/b13/author/production-fixtures-alias.log` and `fixtures/runs/b13-s1-production-f1455.json`.
- After the pharmacy timeout, no browser submission or screenshot was made and the fifth allocated model request was not spent. The alias run used four message submissions (three AI replies, one timeout fallback) plus five forced fallback requests. The protected deployment run returned nine HTTP 401 responses before the application.

## Targeted pharmacy browser recheck

- One fresh submission was authorized for the affected fixture after the partial run. A browser driver opened the actual production UI in a fresh Chromium context, pasted the exact pharmacy fixture, and clicked Get guidance once. The driver forwarded one guidance POST and made no retry.
- The response was HTTP 200, source AI, and Low risk. The current checker passed P2, P4, and W. The UI said the message looks normal, gave a trusted way to check, and made no safety guarantee. The [raw result](../../checks/b13/browser-final/browser-final-results.json), [driver log](../../checks/b13/browser-final/browser-final.log), and [screenshot](../../checks/b13/browser-final/pharmacy-final.png) preserve the check.
- The [binding record](../../checks/b13/tested-binding.json) ties the tested alias to the source revision through the Ready deployment and the commit-specific successful Vercel status. Source revision remains f1455cb5ec9743e87cee8855f66314a0edb57ee7.
- B13 used five model attempts in total. The earlier timeout remains failed evidence in its original run. This single fresh answer verifies the targeted fix; it does not guarantee future model wording or replace B14's full fixture run.

