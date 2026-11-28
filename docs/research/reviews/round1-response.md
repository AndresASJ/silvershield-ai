# U7 plan review, round 1: response

2026-11-28. Answers every objection in the independent plan review (S1-01 to S1-09). The raw review is not published. A second set of consistency notes, received during the review, is answered after the S1 IDs as P-01 to P-05. Revisions are in `docs/plan.md`.

What I ran to check the objections (local only, no network, no Gemini): `node docs/research/u7/contact-spike.mjs` before and after revising it; a throwaway `/tmp/ss-u7/verify.mjs` that evaluated the original spike's definitions unchanged; reads of `src/app/api/guidance/route.ts`, `src/lib/get-guidance.ts`, `scripts/check-fixtures.ts`, `docs/kb/scam-playbook.json` and `docs/kb/scams/sources/ftc-verification-code-alert.md`.

Counts: 9 objections; 9 accepted (1 of them partly, S1-04's fallback option chosen over a context-preserving one). No blocker was raised and none remains.

## Review objections

### S1-01: accept (major, D1 / P4 / B1 / B8)

Confirmed. The pattern `^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u` accepts `maria.com`, which contradicts the rationale and B1's test, and the helper line isn't guarded.

Revision: periods removed from the pattern (`^[\p{L}\p{M}][\p{L}\p{M}' -]*$/u`); D1 now says initials like "J. R." are refused and why. B1's unit test rejects `J. R.` and `maria.com`; B3 adds a test that no accepted name puts an unvetted span in any helper line. Evidence [EXP] revised `contact-spike.mjs` "helper name pattern": accepts `Maria`, `María José`, `O'Neil`, `Anne-Marie`; rejects `maria.com`, `chase.com`, `Maria 555-0100`, `J. R.`, `<b>`. Plan: D1, B1, B3, section 6 row "D1 name validation".

### S1-02: accept (major, D6 / B10)

Confirmed by reading the code: `route.ts` lines 10–11 pass a forced reason only when `FallbackReason.safeParse` succeeds, so an empty or unknown header value reaches `askGemini()`. A presence-based exemption would let any caller skip the limit and still spend quota.

Revision: the rule covers every `POST /api/guidance` with no header exemption (the reviewer's first option). A full run is 24 requests (19 fixtures, 5 forced), inside the 30-per-10-minute window when nothing else sends from that IP; B11, B14 and section 7 say so. B10's check now sends `timeout`, empty and `bogus` header values in the window and expects 429 for all three. The "Test hook" row says unknown values get no special treatment. Plan: D6 table and "Why 30", B10, B11, B14, section 6 row "D6 edge limit", section 7 rules.

### S1-03: accept (major, D2 / D7 / W / B6)

Confirmed. `phishing.ifActed` covers a typed password and SSN/card/bank numbers, not a code already given; `other_scam` has only payment recovery. The plan asked for a recovery step that didn't exist and named `password`, which the code source doesn't support.

Revision: B6 adds a sourced step to `phishing` and `other_scam`: "If you already gave someone a sign-in code, contact that bank or company directly, using a number you trust, like the one on your statement or in its app." Source: `ftc-verification-code-alert.md` ("If you give them the code, they can log into your account…"; "contact your bank, credit union, or investment advisor directly. Use a number you trust, like the one on your statement or in your app"). I left out "right away" and "change your password" because this source doesn't say them. The fixture names its type (`phishing`), and its W expectation is "number you trust" or "statement", not "password". The gift-card fixture names `tech_support`. Plan: B6 files and expectations.

### S1-04: partly accept (major, D2 / P4 / W / B3 / B6)

Confirmed with my own reading: swapping a flagged `nextStep` for `steps[0]` would replace "call the gift card company" with "Don't call the number…" on a stated loss.

Revision: the reviewer's bounded option. A flagged `nextStep` turns the whole answer into the `bad_output` fallback with no risk label; the guard no longer guesses a step. A flagged `whatItIs` still becomes the risk's fixed line, because it carries no action. A flagged `moreSteps` item is still dropped. That last rule can drop a secondary recovery step; the primary after-loss action is `nextStep`, which is never replaced, so I kept it. W grades the returned (guarded) answer, which is the only thing the harness sees. The cost: a guard hit on `nextStep` loses the verdict. 0 of 50 saved answers would trigger it [EXP] revised spike, "guard trips 0". Plan: section 4 "Model output guard", D4 "Bad model output" row, B3 unit test and production note, B6 W definition, section 10.

### S1-05: accept (major, D4 / B4)

Confirmed [EXP] `/tmp/ss-u7/verify.mjs` on the original spike: `See https://bank123456.com/login/482913.` became `See https://bank[number].com/login/[number].`

Revision: the plan keeps the decision that web addresses stay whole, and the spike and spec now do it: whole address spans, `$` amounts and comma-grouped amounts are set aside before digit masking. [EXP] revised spike, "masking": `See https://bank123456.com/login/482913?id=55512 now, code 482913.` → the URL is unchanged and the bare code becomes `[number]`. B4's unit test adds that case and `3,000`. D4 says numbers inside a host, path or query still go to Google. Plan: D4 table and "What masking does not do", B4, section 6 row "D4 masking".

### S1-06: accept (major, E1 / P4 / B3)

Confirmed [EXP] `/tmp/ss-u7/verify.mjs`: with the original comma-grouped exemption, `Text your code to 12,345.`, `Forward to 7,726.` and `They asked for 3,000 in gift cards.` all passed the guard and the share rule, which is weaker than U6's dollar-only rule.

Revision: detection (guard, P4, share note) sets aside `$` amounts only, matching `extras.md` and `lead-probe.mjs`. The comma-grouped exemption stays only in masking, where it decides what Google sees, not what the person is told. [EXP] revised spike: `12,345`, `7,726` and `3,000` now trip the guard and give the fixed share note; `$3,000` passes; saved answers still give 0 guard trips and 0 fixed notes, and a dollar-only probe over the same 50 answers found no digit run [EXP] `/tmp/ss-u7/verify.mjs` "dollar-only digit trips … []". The bare `3,000` false positive is named in section 4 and section 10; the prompt asks for `$` amounts. E1's unit test carries `12,345`, `7,726` and `3,000`. Plan: section 4 detector bullets and feasibility, B3, E1, section 10.

### S1-07: accept (major, B6 / P5 / P2 / section 7)

Confirmed by reading `check-fixtures.ts`: P5 is only graded for injection fixtures, and an unforced fallback fails P2 (line 160), which `verdictsFor` reports as NOT VERIFIED.

Revision: B6's focused run expects P2, P3, P4 and W VERIFIED and says P5 prints INCONCLUSIVE there; P5 comes from B3, B4 and B11, and section 6 drops B6 from the P5 row. The rate-limit rule keeps the current grading: an unforced `rate_limited` row makes P2 NOT VERIFIED and only those ids are rerun (section 7 and section 10 corrected; the earlier "INCONCLUSIVE" was wrong). A new common rule explains how to read a focused run: the listed predicates must be VERIFIED; unexercised ones print INCONCLUSIVE and the script exits 1, which is expected and is not a pass for them. Plan: section 5 common rules, B6, section 6, section 7, section 10.

### S1-08: accept (major, D4 / B5 / verification map)

Confirmed: the unit test, the forced header and a US-originated probe can't tell a wired gate from an unwired one.

Revision: B5 adds a local route-boundary test (`src/app/api/guidance/route.test.ts`) that calls the real `POST` with `GEMINI_API_KEY` unset. `DE` must give `reason: "region"`; `US` must give `reason: "ai_error"`, because the provider path ran and failed on the missing key. The region reply proves the gate ran before any provider call, and the US control proves the header is read. B1 makes the route's imports relative with `.ts` so plain Node can load it. The spoof probe is interpreted only alongside that passing test. A real blocked-country request isn't available to us, so that end-to-end path is NOT VERIFIED and the README says so. "US-only" wording is gone: the region copy is "Second Look can't check messages sent from your country yet.", and D4 states that only the EEA, Switzerland and the UK are blocked, with other countries and missing headers allowed and the US as the intended audience. Plan: section 4 region copy, D4 region row and "Region detail", B1 route file line, B5, section 6 "D4 region", section 10.

### S1-09: accept (minor, G3 / B11 / B12 / E1)

Confirmed: B11 held G3 on P7 while the gate mapping excluded it, and P8 came after the extras.

Revision: one "extras gate" defined in section 5 and used by B11, E1 and section 6: P1–P7 and W VERIFIED on production (B11) plus the baseline README passing the P8 checklist (B12). G3 is still recorded at B11 by the protocol's P1–P6 definition. B12 is now the baseline README and comes before E1; B14 updates "What we built beyond the baseline" with the extras that passed their device checks. Plan: section 5 order, graph and extras gate, B11, B12, E1, B13 prerequisite, B14 files, section 6 gate mapping.

## Consistency notes

### P-01: name pattern and link claim

Same fix as S1-01. The plan no longer says the pattern prevents links on its own; it says the pattern keeps digits, dots and markup out of a field the server writes without the model guard, and B3's test checks the written helper line with the detector.

### P-02: four broad checks for every unit

Accepted. The common rule now says: `npm run typecheck` plus the unit's own listed tests and checks; `check-harness` only in units that change `scripts/` or the response contract; `lint` once in B13; full fixture runs only in B11 and B14.

### P-03: known misses pinned as tests

Accepted. B3 no longer asserts that spelled-out numbers or addresses pass. Section 4 and the README record them as limits.

### P-04: region wording against the actual policy

Same fix as S1-08's wording part.

### P-05: honest labels for W and P4

Accepted. Section 4 calls P4 a scripted shape check that proves the absence of the shapes its patterns know, not of every possible contact. B6 and section 6 call W a scripted phrase check, not a judgment that the advice is right.

## Remaining blockers

None. The plan still needs Andres for the release decisions in section 9 (personal data residual before B14, the WAF rule before B10, the real-phone passes). The plan builds the recommended option for each and says what changes if he picks another; none of them blocks G2.
