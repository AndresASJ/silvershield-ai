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
