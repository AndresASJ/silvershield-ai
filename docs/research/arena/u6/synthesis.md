# U6 arena: synthesis note

How the ranked outcome in `extras.md` was picked, 2026-11-28. The rubric, three candidates and the judge's verdict in this folder are kept unchanged as evidence. `extras.md` is the one canonical U6 outcome. A separate, unpublished draft of the outcome is superseded (section "The superseded draft").

## Phases

| Phase | Status | Artifact |
|---|---|---|
| Frame | Done, kept | `rubric.md`; the candidate and judge prompts are not published |
| Fan out | Done, kept, not rerun | `candidate-a.md`, `candidate-b.md`, `candidate-c.md`, each written independently |
| Cross-judge | Done, kept unchanged | `verdict.md`, from a judge that wrote no candidate and judged by letter only |
| Pick | Done here | This file |
| Graft | Done here | `extras.md` |
| Verify | Done here | "Verification" below |

The first synthesis attempt stopped on a timeout after all three candidate files were saved. This synthesis finished the same arena. No candidate or judge was rerun or replaced. The stopped attempt also left a draft outcome, which is not published; the section "The superseded draft" compares it.

Two limits on independence, stated so nobody reads more into the scores than is there:

- `verdict.md` was already on disk when this synthesis started, and it was read in the same pass as the candidates. The synthesis scores below were set criterion by criterion against `rubric.md` with the candidates open, but they weren't written down before the verdict was read.
- Candidates A and B both wrote their keyword probe to `/tmp/ss-u6-signs.mjs`, outside their assigned files, and the two runs overwrote each other. The file on disk holds A's patterns. B printed its five patterns inline, and the judge reran them separately and reproduced B's counts (`verdict.md` section 3 item 6). The ranking doesn't depend on those counts. B did rank the warning-sign feature third, above its cut after three; A and C put it below their cuts, and the judge and this synthesis leave it below the cut because of the false positives the judge found, not because of the match counts. This synthesis didn't rerun the counts and doesn't cite them.

## Scores

Each criterion 1 to 5, per `rubric.md`. Synthesis first, judge in brackets.

| | R1 Boundary | R2 Evidence | R3 User value | R4 Scope | R5 Risks | R6 Checks and cut | Total |
|---|---|---|---|---|---|---|---|
| A | 5 (5) | 4 (4) | 5 (5) | 4 (4) | 4 (3) | 4 (4) | 26 (25) |
| B | 4 (4) | 4 (4) | 4 (5) | 4 (4) | 3 (3) | 3 (3) | 22 (23) |
| C | 5 (5) | 4 (5) | 4 (4) | 4 (5) | 5 (5) | 4 (5) | 26 (29) |

Where the synthesis differs from the judge:

- **A, R5: 4 against 3.** A is the only candidate whose share design fails safe: one unvetted contact anywhere in the payload drops the whole share to fixed text, instead of partly scrubbing it. That shape survives the judge's finding that the checker's regexes miss foreign numbers, short codes and non-ASCII hosts, because the fix is a broader detector, not a different design. The judge is right that A misses echoed personal details and calls wrong-type recovery steps "harmless" without support. Those cost a point, not two.
- **B, R3: 4 against 5.** B's third feature serves only the AI-unavailable path, and its button label "Send this to Maria" can read as the app sending. B flagged the label itself, but the design still uses it.
- **C, R2: 4 against 5.** C's tagging is honest and it claims nothing it didn't run, but it ran nothing and cites less specifically: no file lines, no fixture ids, and it calls a structured contact list "U7's existing contact-rendering decision" when U7 hasn't decided it (`verdict.md` section 3 item 12).
- **C, R4: 4 against 5.** C's share scope says the note holds "risk wording and immediate next step" and leaves what is exported, and what happens when the text isn't safe to export, to "after the required P4 fix". It has no fixed-text alternative. A supplies that.
- **C, R6: 4 against 5.** C's checks cover the right cases (capability failures, cancellation, real devices, answer reuse) but name no fixtures and use compound pass conditions such as "verify the note agrees with each displayed answer".

The synthesis and the judge agree on the base and on the top two, and both put the cut after two. The disagreements are about how much credit A's concrete specs and C's caution each deserve, which is why the result takes its frame from C and most of its specifics from A.

## Base: C

A and C tie on the synthesis totals. C is the base because the part of a synthesis that is hardest to retrofit is the frame, and C's frame is the one worth keeping:

- Its cut after two is the one the evidence supports. A's third item (type-only recovery disclosure) and B's third (keyword line on the fallback) both carry a correctness risk the judge demonstrated and this synthesis checked (below).
- Its risk model treats echoed personal details, false "sent" or "copied" states, denied capabilities and the unassessed fallback as separate failures, and gates shipping on real-device checks rather than browser stubs.
- It separates required after-loss advice (when the message says so) from an optional recovery shortcut, which the other two blur.

C as written is not buildable as a spec: its share contents and contact handling are vague. The grafts fill those gaps.

## Grafts

| What | From | Where in `extras.md` | Changed how |
|---|---|---|---|
| Fixed-text fallback when model text isn't safe to forward, and the unassessed fallback note | A 3.1 | Extra 1, note table | The fixed form uses the state's own verdict line, never the high-risk example A wrote |
| "Share with Maria" label and the "Can we talk about it?" ending | A 3.1 | Extra 1, behavior | Kept as is. B's "Send" label rejected |
| Adversarial unit cases with a contact in each model field | A 3.1 acceptance | Extra 1, check 1 | Adds the judge's three counterexamples and a vetted-number case |
| 7726 stays an instruction, DOJ hours shown, exact `tel:` targets | A 3.2, B 2 | Extra 2 | Unchanged |
| Contact-contract change counted inside the extra when U7 keeps one string | B 2 | Extra 2, dependencies | Unchanged |
| Omitting the paste still lets the model echo names, companies and amounts; README must say so | B 1 | Extra 1, risks | Adds the preview as the person's control |
| No false "sent" state on share cancel | B 1, C 1 | Extra 1, behavior | Merged with C's denied-clipboard path |
| Fixture ids with callback numbers and links for the browser checks | A, B | Both checks | Ids and numbers checked against `fixtures/messages.json` |
| Real-device checks separate from stubs; reuse obtained answers instead of new submissions | C | Both checks, "Checks the extras add" | Unchanged |

Settled here because the candidates disagreed and the judge left the exact contract to U7:

- **Partial scrub (B) or fixed-text fallback (A).** Fixed-text fallback. A scrub is only as safe as its detector is complete, and the judge showed the checker's detector isn't. A scrubbed step also reads badly: "Call (number removed) to confirm" is a half-instruction for the helper. Falling back to fixed text with a deliberately broad detector fails safe: a miss in the over-wide direction only thins the note.
- **Which model text goes in.** `whatItIs` and `nextStep` only. No contacts list and no `moreSteps`. With no contacts in the note at all, the rule doesn't need an allowlist, so it can't be fooled by a contact that looks vetted.
- **Preview.** Kept from C, slimmed: one panel on the same answer, one action chosen by capability (**Share** or **Copy**), and **Back to the answer**. C had **Share note**, **Copy note** and **Back** together, which is one choice more than the one-action rule wants (vision.md "How it feels").
- **Web links inside tap-to-call.** Left out, as the judge advised. A's same-tab Back concern is real and belongs to its own U7 check.

## Rejected from the candidates

- A's claim that none of its five extras adds a Gemini call: **Try again** does (`verdict.md` item 1). Try again stays below the cut.
- A's "on screen the person can see the number came from their message": the answer renders model text with no provenance label [CODE] `src/app/guidance-form.tsx` `Answer()`.
- A's "generic enough to be harmless" for wrong-type recovery steps: the playbook's after-loss lines are action-specific.
- B's zero-quota claims for checks that submit fixtures, and its substring veto that could reject a vetted contact the person happened to paste (`verdict.md` items 8 and 9).
- B's sequencing line "spend what's left on required work" after extras. Required work comes first here.
- B's secrecy wording "It asks you to keep it secret": a keyword match doesn't show intent.
- C's two-button preview, for the reason above.

## The superseded draft

Read after this synthesis was written, only for a worthwhile difference. It converges: the same ranking (share, then tap-to-call), cut after two, the same three below-cut items in the same order, the same rejections. It took A as its base; this synthesis took C. Two syntheses written without seeing each other reached the same shape, on top of three candidates and the judge agreeing on the top two. That is strong agreement.

| Difference | Draft | `extras.md` | Decision |
|---|---|---|---|
| Preview before sharing | None: the share sheet's compose window, or a read-only block after copying, shows the text | One panel on the same answer with the exact note, one action, and Back | Kept the panel. The note can carry echoed names and amounts, so the person should see it before it leaves, and the compose window's preview isn't checked on any phone [INFERENCE, med]. It is off the main path: the next step is already on screen. A real-phone try can remove it if it reads as a needless extra tap |
| Which text goes in | `whatItIs`, `nextStep`, `moreSteps`, with vetted contacts allowed | `whatItIs` and `nextStep`, no contacts at all | Kept the shorter note. With no contacts allowed, the rule needs no allowlist |
| Contact guard | Removes vetted numbers and hosts, then flags 5+ digit runs, schemes, `www.` and `name.tld` in any script; 12 of 12 cases, 0 of 20 saved answers flagged (`probes/share-guard.mjs`) | No allowlist; flags 3+ digit runs outside dollar amounts, so short codes like 7726 and 911 fail closed; 18 of 18 cases, 0 of 50 saved answers (`lead-probe.mjs`) | Independent agreement that a broad, fail-safe rule costs little on real answers |
| Open call for Andres | The note shares the answer, not the message; a second explicit "Include the message" choice if helpers need it | Had "no new Andres-only decision" | Grafted into `extras.md` "Uncertainty and open calls" |
| Below-cut items | Go to the README's "What we'd do next" | Didn't say | Grafted |
| Browser-check call budget | Four real Gemini calls, stated | Unstated | Grafted: at most five fresh calls, none if P1 answers are reused |
| KB edits | INDEX section listing `outcome.md` and `probes/`; vision.md "Open" replaced, pointing at `outcome.md` | None | Rewritten to point at `extras.md`; `outcome.md` and `probes/` are not listed |

The draft's `probes/fallback-signs.mjs` reproduces B's printed patterns (6 of 12 scam fixtures, 0 of 3 legitimate, and B's three extra sentences). It agrees with the judge's rerun. Nothing in this outcome depends on it.

## Verification

### Ranking-critical claims checked here

| Claim | How | Result |
|---|---|---|
| Both names still go to Gemini | Read `src/lib/get-guidance.ts` 104–105 | Confirmed |
| Fallback logs can hold reply text | Read line 165: `String(error).slice(0, 300)` | Confirmed |
| P4 lets echoed contacts through | Read `contactsIn()` in `scripts/check-fixtures.ts` | Confirmed: echoed phones and hosts are excluded from `foreign` |
| Contacts are one flattened string today; 7726 special-cased | Read `whoCanHelp()` | Confirmed |
| The model is told to name the message's warning sign and may name the company | Read `SYSTEM_INSTRUCTION` | Confirmed; basis for the personal-details risk |
| Two voice helplines, hours only on DOJ, 7726 separate | `jq -c '.contacts[] \| {id, phone, url, hours}' docs/kb/scam-playbook.json` | Confirmed |
| Ten types have after-loss steps, `not_a_scam` none | `jq -c '.types[] \| {id, ifActed: (.ifActed\|length)}' docs/kb/scam-playbook.json` | Confirmed |
| Fixture ids and the numbers and links in their messages | Node over `fixtures/messages.json` with the checker's regexes | `tech-support-popup-described` 1-844-555-0177, `tech-support-renewal` 1-888-555-0142, `ssa-suspended-text` 1-877-555-0113, `bank-login-text` chase-secure-verify.com, and others; matches A and B |
| `playbook.ts` has no `server-only` guard (B) | Read `src/lib/playbook.ts` | Confirmed; extra 1 no longer needs the playbook in the browser |
| Every claim ID cited in `extras.md` exists | `grep` of the claim headings in `docs/research/notes/` and `docs/kb/key-facts.md` | Confirmed (see final check) |

### Synthesis probes

All ran locally, read only, no network, no Gemini call, no `/api/guidance` post. They are synthesis verification, not candidate results, and show feasibility, not coverage. Both probes live in one committed file: `node docs/research/arena/u6/lead-probe.mjs`.

**Probe 1: a broad contact rule against the checker's regexes.** The rule:

```js
const MONEY = /\$\s?\d[\d,]*(?:\.\d+)?/g; // dollar amounts are set aside first
const ANY_DIGITS = /[+(]?\d[\d\s().-]*\d/g; // tripped when the match holds 3+ digits
const ANY_HOST = /(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S+|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/iu;
```

Result, 18 of 18 hand-written cases as expected. Tripped (the checker found nothing on the first three and on the three short-number cases): `Call +44 20 7946 0018.`, `Text your sign-in code to 12345.`, `Open https://пример.рф.`, `Call 1-888-555-0142 back.`, `Go to chase-secure-verify.com/login now.`, `Your code is 48213 and the 10 a.m. call`, the vetted `Call the AARP helpline at 877-908-3360.` and `Forward the text to 7726 (SPAM).` (the note carries no contacts at all, so a vetted one drops it to the fixed form too), `Text STOP to 1234.`, `Call 911 if you are in danger.`, and "pay 3,000 in gift cards" without a dollar sign. Not tripped: "$3,000 in gift cards", two voice.md sample steps, "$10,000 by wire", "$25.00", "10 a.m.", "U.S. Marshals said a.m. was fine".

History: the first committed version (d55eb08) tripped only on five or more digits, so "Forward it to 7726" passed while `extras.md` promised no short codes. An advisory caught the mismatch before acceptance; the rule now fails closed on three or more digits outside dollar amounts. In an earlier scratch run one expectation ("$10,000" tripping) was wrong and was corrected.

**Probe 2: how often the rule would thin a real note.** The same rule over `whatItIs` and `nextStep` of every AI answer in `fixtures/runs/u3-production-lookup.json`, `u3-C-lookup-onecall-run1.json`, `u3-C-lookup-onecall-run2.json` and `u3-wording-production.json`. Result: 50 AI answers, 0 would take the fixed note, 0 rows with an echoed contact. These answers come from the pre-U5 prompt.

### Final artifact check

`node /tmp/ss-u6-lead2/check.mjs` (throwaway, local file reads only), run after the last edit to `extras.md`, `synthesis.md`, `docs/kb/INDEX.md` and `docs/kb/vision.md`: 47 pass, 0 fail. It checks that each ranked extra has scenario, behavior, evidence, dependencies, risks, acceptance and rank reason; that the required table covers every brief item and sits above the extras and the cut; no time estimates; all 25 cited claim IDs resolve in the notes and key facts; all 16 cited repo paths, the run files and the 4 fixture ids exist; the callback numbers quoted are in those fixtures; the `tel:` targets, DOJ hours and verdict lines match the playbook and voice.md; INDEX and vision.md point at `extras.md` and never at the draft; the provenance of every artifact is recorded; no banned words, curly quotes or em dashes; and every preserved file is present. `node docs/research/arena/u6/lead-probe.mjs` exits 0 with 18 of 18 cases and 50 saved answers. A second check of the rule's promise: the probe output shows 7726, a 1234 short code, 911 and 877-908-3360 each tripping the rule, and `extras.md` states the three-digit rule with no leftover five-digit wording (6 of 6 pass).

What is proven: the documents are complete and their citations resolve, and the contact rule behaves as described on hand-written cases and saved answers. What isn't: any app behavior. Both extras are proposals; their acceptance checks run in the build.
