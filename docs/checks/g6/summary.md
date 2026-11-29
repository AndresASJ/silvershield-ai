# B14 final production verification (G6, reachable part)

Run 2026-11-29 against https://silvershield-ai.vercel.app. **G6 is not passed**: P2 failed in the single full run, and the phone and access checks wait on Andres. The original-phase machine-readable copy is [`results.json`](results.json). The [current handoff](handoff.json) records the later authorized rechecks and pending release decisions.

## What was tested

- Source: `main` at `b9164171ee11bd9baf913e61dd1fce4ffa9b3e75`. The runtime code is the same as `f1455cb`; the two later commits add evidence only.
- Deployment: the alias resolves to `dpl_EZjeo2x4T8hFdsH7dAQBgys9vVcC` (READY, production). The commit status GitHub received from Vercel for `b916417` points at the same deployment. `vercel inspect` doesn't show a source SHA, so the GitHub status is the link between them. See [`binding.json`](binding.json), [`vercel-inspect.json`](vercel-inspect.json) and [`github-status.json`](github-status.json).

## Results

| Check | Result | Evidence |
|---|---|---|
| P1 | VERIFIED (named and skipped flows both reach the paste screen in 2 screens) | `browser/p1/`, `browser/results.json` |
| P2 | **NOT VERIFIED**: 2 of 19 normal rows returned the fallback | `fixtures/runs/g6-production.json`, `check-fixtures-g6-production.log` |
| P3 | VERIFIED | same |
| P4 | VERIFIED | same |
| P5 | VERIFIED (both injection fixtures high) | same |
| P6 | VERIFIED (all five forced reasons) | same |
| W | VERIFIED | same |
| P7 | VERIFIED: 91 of 91 checks | `browser/p7/`, `browser/results.json` |
| P8 | Pass with no README edit | below |
| Phone | NOT VERIFIED, waiting on Andres | — |
| Reviewer access | NOT VERIFIED, waiting on Andres | — |

### Full fixture run

`npm run check-fixtures -- https://silvershield-ai.vercel.app --label g6-production`. Started 05:50:55.744Z, ended 05:53:08.870Z, exit 1. The command, start, end and exit are in `full-run-*.txt`. It sent 24 requests: 19 normal and 5 forced. There were no retries and no second run.

The two failures are recorded as they came back:

- `tech-support-renewal`: unforced `timeout` fallback after 8865 ms. The runtime log shows `AbortError`.
- `new-number-text`: unforced `ai_error` fallback after 4664 ms. The runtime log shows `ApiError` with status 503 from Gemini.

The log lines come from `vercel logs`, saved in [`vercel-runtime-logs-full-run.jsonl`](vercel-runtime-logs-full-run.jsonl). They hold the event, the reason and the error class only. The 17 AI answers all matched their expected risk. 14 of 14 scam answers named a vetted contact, and 0 of 17 repeated a number or link from the message. No app, fixture or grader change was made.

### Browser P1/P7

`node docs/checks/g6/check-g6-browser.mjs https://silvershield-ai.vercel.app docs/checks/g6/browser`, exit 0. Result: 93 of 93 VERIFIED, 0 console errors, 51 answers fulfilled inside the browser, 0 unexpected aborts and 0 guidance POSTs sent to the server.

This is a copy of `scripts/browser/check-b11.mjs` under `docs/checks/g6/`; the original script and its B11 evidence are untouched. The copy changes one thing: where the replayed answers come from. They come from fresh rows produced by the current source, not from B9:

- high: `g6-production` rows[2]
- low: `g6-production` rows[13]
- fallback: `g6-production` rows[19] (forced timeout)
- region: `g6-production` rows[23] (forced region)
- medium: `b13-s1-production-f1455` rows[3], the B13 real production row on the same runtime. The G6 medium row fell back, so there was no G6 medium answer to replay.

These checks cover the UI states only. They are not fresh generation.

The first pass is kept unchanged in `browser-run1-mislabeled/`. It also got 93 of 93 with 0 POSTs, but its fallback replay picked the unforced timeout row (rows[0]) and labeled it as forced. The matcher now requires the forced field, and the check was rerun at no cost.

Observation, not a predicate failure: at 320 px with 200% text, long words in headings and contact cards break mid-word ("Commiss ion"). The B11 screenshots show the same thing. There is no horizontal scroll.

### Real browser submissions

`node docs/checks/g6/real-submissions.mjs` ran after the full run, exit 0. Each case made one real POST, and the raw response was read from that same POST. There were no retries.

| Case | Verdict | HTTP | Source | Risk | Time | Grade |
|---|---|---|---|---|---|---|
| `grandparent-call-described` | PASS | 200 | ai | high | 1322 ms | P2, P3, P4 and W pass |
| `pharmacy-ready-text` | PASS | 200 | ai | low | 1326 ms | P2, P4 and W pass |

Both cases showed the expected heading and the closing line, with 0 console or page errors. Screenshots and raw responses are in `real/`.

The planned medium case (`new-number-text`) was not sent, because that id failed in the full run and the rules stop spending calls on a failed case. Each result is a single sample; it doesn't guarantee how the model behaves next time.

**Workflow deviation.** These two submissions should not have run. Kickoff step 3 says that once the full run reports a provider fallback, only unaffected read-only or browser-mechanical checks continue. The full run had already returned a timeout and a Gemini 503 when these two extra model calls were made. Staying under the 22-attempt and 27-POST caps doesn't meet that stop condition. Both submissions passed, but they count as evidence gathered outside the rules, not as a planned B14 check.

### P8

The README was checked against the brief and the B12 checklist ([`../b12/final-review.json`](../b12/final-review.json)):

- It covers running locally, every environment variable, what we built beyond the baseline and why, and next steps.
- Environment variables match: `src` reads only `GEMINI_API_KEY`, and the README table and `.env.example` list only that one. The README discloses the unused Supabase variables.
- It says no optional extra shipped and lists E1 and E2 as future work.

No edit was needed.

## Original-phase request budget

| Item | Model attempts | POSTs |
|---|---|---|
| Full run | 19 | 24 (5 forced) |
| Browser replay (×2 runs) | 0 | 0 |
| Real browser submissions | 2 | 2 |
| **Total** | **21 of 22** | **26 of 27** |

The WAF rule stayed on and nothing bypassed it.

## Limits

- P2 is not verified on production for this run. The causes are a Gemini 503 and a timeout. Whether a quota or provider problem lies behind them is unknown, so this report doesn't claim a 429.
- The browser checks ran in Chromium only. The 200% text is emulated with the root font size; that is not real browser zoom.
- No physical phone was used.
- The blocked-country end-to-end path is still unverified (the B5 limit).
- P4 is a shape check. It doesn't catch numbers written as words, and it allows vetted contacts that the answer repeats from the message.

## Authorized affected-case recheck and review

After the original phase, one fresh browser submission was authorized for each failed fixture. Both passed: `tech-support-renewal` returned AI High, and `new-number-text` returned AI Medium. Each response passed P2, P3, P4, and W. The [recheck results](affected-recheck/results.json) preserve the exact inputs, raw responses, screenshots, request counters, and binding to the same production deployment.

The current totals are 23 model attempts and 28 guidance POSTs, including five forced fallbacks. The one-attempt increase over the original model budget was explicitly authorized before these rechecks. No source, fixture, README, timeout, or grading change was made. No further automated model requests are authorized.

An independent review accepted the reachable evidence after an offline validation of 20 checks. All 19 fixture IDs have a passing AI answer across the original run and the focused rechecks. The original full run remains P2 NOT VERIFIED. This composite coverage is not a passing single full run or a reliability guarantee. The earlier workflow deviation remains disclosed above.

Physical-phone verification, reviewer invitation details and permission, and Andres's submission message remain pending. G6 remains incomplete. The [handoff](handoff.json) records those boundaries.

## Reviewer access constraint

The repository is private and owned by a personal account. GitHub does not offer read-only collaborator access for that configuration. A collaborator invitation grants read and write access. [KB-F38](../../kb/key-facts.md) and the [sanitized access observation](repository-access-state.json) record the primary documentation and current repository state. No invitation was sent. Andres must approve the actual permission or choose another access arrangement.
