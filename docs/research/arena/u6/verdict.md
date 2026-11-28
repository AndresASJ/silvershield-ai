# U6 arena verdict

[INFERENCE, high] Use C as the base. Build the helper handoff, then vetted tap-to-call. Stop after those two. Graft A's short share wording and defensive export cases, plus B's explicit warning about personal details echoed into an answer. Leave both new fallback advice systems below the cut.

## 1. Scores

[INFERENCE, high] These are editorial judgments against R1-R6 in `rubric.md`, not measured app results. Each score is out of 5. Feature count earns no credit.

| Candidate | R1 Boundary | R2 Evidence | R3 User value | R4 Scope | R5 Risks | R6 Checks and cut |
|---|---|---|---|---|---|---|
| A | 5: Lists every required item above the extras and preserves the approved choices. | 4: Specific sources and useful code readings; retry-cost and export-safety claims overreach. | 5: Helper handoff, reachable contacts, and optional recovery advice serve concrete moments. | 4: Bounded changes, but share capability failures are incomplete and retry contradicts the zero-call summary. | 3: Recognizes the echoed-contact hazard; the proposed scanner is incomplete, generated personal details receive little attention, and wrong-type recovery advice is dismissed too readily. | 4: Strong synthetic export cases and real-phone checks; the third feature's cut-line case depends on unmeasured use assumptions. |
| B | 4: Required-work table is complete, but summary and cut-line wording put required work after extras. The unranked return-to-input change also needs accounting. | 4: Good privacy analysis and reproducible pattern examples; check-quota claims are false and several use-frequency claims lack evidence. | 5: Helper sharing and call actions directly serve the user. The fallback improvement addresses a recorded failure mode. | 4: Small modules and explicit exclusions; share permission failures and conflicting fallback wording remain unspecified. | 3: Names echoed personal data and false positives, but the displayed secrecy sentence still asserts intent from a keyword match. | 3: Useful browser checks, but the zero-quota claim contradicts the proposed submissions, link checks can reject vetted contacts, and the third feature has unresolved wording risk. |
| C | 5: Keeps required work separate, including baseline advice when a loss is already stated. Reopens no fixed choice. | 5: Distinguishes source facts from proposals and does not claim unrun behavior as verified. | 4: Strong helper and helpline fit. A preview plus separate export controls adds interaction without user evidence yet. | 5: Explicit exclusions, capability failures, fallback behavior, and conditional contact-contract changes are covered. | 5: Covers generated personal details, denied clipboard access, cancellation, false success, unsafe contacts, and unassessed fallback status. | 5: Checks real device behavior separately from browser stubs, reuses obtained answers, and draws a defensible cut before new advice branches. |

## 2. Mislabeled required work and reopened decisions

[SRC] All three candidates explicitly list every required-work category from `brief.md` section "Work that is required, not optional" above their ranked extras. None sells removing names, repairing logs, deciding personal-data and regional release handling, fixing the P4 gap, adding an ambiguous fixture, wording checks, D3, D6, U5 phone checks, or P1-P8 as an optional feature. See A section 2, B section 2, and C "Required work before any extra".

[SRC] All three retain onboarding B, compact A, Identity 3, Screen colors, action-triggered motion, and no on-screen privacy notice. A and C explicitly retain reduced-motion behavior; B abbreviates that fixed-design list rather than proposing contrary motion. Compare their boundary sections with `brief.md` and `docs/research/prototypes/refinement/README.md`.

[INFERENCE, high] Two B passages need correction before synthesis:

- [SRC] B summary: "Build 1 to 3 in order while each one's own check passes, then stop and spend what's left on required work and P1–P8." B section 4: "Stop there even with time left, and put the time into required work: the U5 build, the name and log fixes, the ambiguous fixture, the wording checks, D3, D6 and P1–P8." [INFERENCE, high] This conflicts with B's own "Required work (above every extra)" table. Required implementation and release decisions precede extras. Final production regression checks also run after extras; they cannot replace the prerequisite work. This is a sequencing contradiction, not an omitted required category.
- [SRC] B section 5, Try again rejection: "The useful part is a U7 design detail, not an extra: the AI-unavailable answer's back action should return to the paste screen with the text kept". The refinement README's "Measured results" records that **Check another message** clears the box. [INFERENCE, med] A separate retained-input return could coexist with that action, so the sentence does not prove a deliberate reversal. It does introduce unranked behavior. Do not silently change the approved reset behavior or count an additional return action as required work.

[INFERENCE, high] A's optional recovery disclosure and C's optional recovery choices are legitimate extras only for actions omitted from the original message. Correct advice when a loss is already stated remains baseline work. C makes that distinction explicit; preserve it.

## 3. Checked claims, errors, and unsupported assumptions

### Method and limits

[CODE] Read the three candidates end to end, the shared brief and rubric, protocol, KB index, vision, users, voice, key facts, all playbook entries, R00-R04, both prototype READMEs, root README, and the relevant source files. Source checks covered `src/lib/get-guidance.ts`, `guidance.ts`, `playbook.ts`, `src/app/guidance-form.tsx`, `src/app/api/guidance/route.ts`, `scripts/check-fixtures.ts`, and `fixtures/messages.json`.

[SRC] Also read the referenced private U2 notebook section. No private notebook details are reproduced here.

[EXP] Ran one pure local `node --input-type=module` heredoc. It read `fixtures/messages.json`, evaluated A's rules from `/tmp/ss-u6-signs.mjs` and B's verbatim section 3 patterns, then exercised B's patterns and the checker's verbatim `PHONE` and `HOST` regexes on synthetic strings. No network or app execution occurred. No Gemini calls, API posts, fixture-checker runs, browser runs, or device checks were made by this judge.

[INFERENCE, high] The deterministic probe checks specific claims and counterexamples. It estimates neither real-world detection quality nor fallback frequency. The fixture set was visible when the candidate rules were written.

### Unsupported, wrong, or incomplete claims checked

1. **A, summary: zero model calls for all five extras.**
   - [SRC] Claim: "None of the five adds a Gemini call". A section 3.5 explicitly proposes that **Try again** "resends the same message once per press".
   - [CODE] `GuidanceForm.submit()` posts to the route; `getGuidance()` calls `askGemini()` unless a forced failure is supplied. A retry during real service recovery can therefore make another Gemini call.
   - [INFERENCE, high] Correct the summary to zero extra calls for the three selected extras. Retry is not a zero-call feature. A's own D6 caveat recognizes this later.

2. **A section 3.1 and B section 3.1: the existing contact detectors do not establish the stated universal export guarantee.**
   - [SRC] A promises "zero phone numbers or hosts outside the playbook" and moves the checker's detectors into the app. B proposes removing "every web address and phone-number shape" outside the allowlist.
   - [CODE] The checker recognizes North American ten-digit phone shapes and ASCII dotted hostnames. It positively recognizes vetted short codes separately, without detecting arbitrary foreign short codes.
   - [EXP] With the checker's exact regexes, `Call +44 20 7946 0018.`, `Text your sign-in code to 12345.`, and `Open https://пример.рф.` each produced no phone or host matches.
   - [INFERENCE, high] A reused regex plus a green P4 result is insufficient proof of unrestricted safe export. B's scrub is proposed rather than implemented, so this is a missing specification, not proof that a future scrub fails. Keep explicit export safety checks and a fixed-text alternative; do not advertise these detectors as comprehensive redaction. A US audience can still receive foreign contact details.

3. **A section 3.1: visible provenance and omitted personal-detail risk.**
   - [SRC] Claim: "On screen the person can see the number came from their message."
   - [CODE] `Answer()` renders generated fields as ordinary text. It gives echoed contacts no provenance label. `SYSTEM_INSTRUCTION` invites message-specific descriptions and company names.
   - [INFERENCE, high] Visibility does not establish provenance. Removing the raw paste also leaves generated names, codes, or amounts possible in the share text. B and C acknowledge this explicitly; A's scanner does not resolve it.

4. **A section 3.3: wrong-type recovery steps are not established as harmless.**
   - [SRC] Claim: "the lines are all generic enough to be harmless", tagged inference.
   - [SRC] The playbook has action-specific instructions: contact a gift-card company, change passwords, contact a bank, report a profile, and visit IdentityTheft.gov. See `prize_lottery`, `refund_renewal`, `romance`, and `phishing`.
   - [INFERENCE, high] A wrong selected type can omit the needed immediate action. Sourced text is not sufficient evidence of appropriateness. Keep a recovery feature below the cut until it handles the action actually taken, including unavailable and unknown classifications.

5. **A sections 4 and 8; B sections 3.4 and 7: visitor and omission-frequency claims lack user evidence.**
   - [SRC] A says fallback is a screen "most visitors never see". B says a person who already acted "is the case most likely to say so".
   - [SRC] R03-F10 records quota pressure, not visitor fallback frequency. R01-F6 covers reported loss rates; it does not measure whether Second Look users disclose a prior action in their paste. `users.md` similarly describes the intended moment rather than observed app use.
   - [INFERENCE, high] Treat these as uncertain product assumptions. Neither justifies promoting the fallback checker or dismissing omitted-action recovery on its own.

6. **B sections 3.3 and 6: the pattern result reproduces, but its source pointer is not a stable reproduction artifact.**
   - [CODE] The current `/tmp/ss-u6-signs.mjs` contains A's simpler patterns, not the five patterns printed in B section 3.3.
   - [EXP] Running B's printed patterns independently still reproduced its fixture-match result and its three example-sentence results. There is no evidence here that B invented its result.
   - [INFERENCE, high] Preserve the inline patterns or move a future reproduction into the eventual check implementation. Do not rely on a shared temporary filename to identify which experiment ran.

7. **B section 3.3: the proposed wording does not consistently contain the demonstrated false positives.**
   - [SRC] B correctly says wording "must say 'mentions', not 'asks for'" after matching a legitimate warning. Its visible secrecy example still says, "It asks you to keep it secret. Scammers say that so no one can warn you."
   - [EXP] B's secrecy regex matched `Never tell anyone your bank password.` Its gift-card regex also matched `Please buy gift cards for your grandchildren for their birthdays.`
   - [INFERENCE, high] A matching phrase does not establish scammer intent or payment purpose. No risk field is necessary for wording to imply an assessment. B's "P3: unaffected" is too narrow a safety argument. This feature remains below the cut without a consistent mention-only contract and adversarial wording checks.

8. **B sections 4 and 6: acceptance-check quota is understated.**
   - [SRC] Section 6 says "every check above except the look-alike's AI run spends zero quota". Section 4 says checks spend "zero Gemini quota or one fixture's worth".
   - [SRC] Section 3.1 proposes submitting the grandparent fixture and four additional adversarial fixtures. Section 3.2 submits two fixtures. Stubbing `navigator.share` records export; it does not stub the guidance request.
   - [CODE] Ordinary submissions reach `askGemini()`. Only the forced-failure path bypasses generation. C explicitly proposes reusing already obtained answers; B's listed submission sequence does not.
   - [INFERENCE, high] Budget those real AI submissions or adopt C's answer-reuse strategy. Forced-fallback checks alone are zero-Gemini-call checks.

9. **B section 6: contact-origin assertions can reject legitimate vetted destinations.**
   - [SRC] Proposed check: fail "on any link whose text appears in the pasted message". Section 3.2 also forbids a link containing any number from the message.
   - [CODE] The playbook allowlist is an authority independent of the paste. Nothing in the input schema forbids a paste from mentioning AARP's real number or ReportFraud.ftc.gov.
   - [INFERENCE, high] A string's presence in the paste does not disqualify an independently resolved playbook contact. Assert destination equality to a server-resolved vetted record. Separately assert that an unvetted input contact never becomes actionable.

10. **B sections 3.2 and 7: a free helpline is not proof of harmless accidental dialing.**
    - [SRC] Claims: "Accidental taps on a hotline cost a free call at most" and unexpected direct dialing would not change rank because "the calls are free helplines".
    - [CODE] The fallback describes the AARP call as free. Neither the route nor playbook controls the device's handler, network charges, or call confirmation behavior.
    - [INFERENCE, high] Keep C's real-device handoff check and never claim a call connected. Treat OS behavior as unverified until exercised. A free service does not remove accidental-call or context-switch risks.

11. **B section 4: reading-load comparison contradicts its own fallback proposal.**
    - [SRC] Claim: extra 4 is "the first that adds reading load to the answer screen". Extra 3 adds a warning-sign sentence directly to that screen.
    - [INFERENCE, high] The distinction can be optional branching versus inline advice. It cannot be no additional reading versus additional reading. This weakens the stated cut-line rationale.

12. **B section 2 and C extra 2: structured contacts are not an already settled API decision.**
    - [SRC] B says the API "needs a contact list". C refers to "U7's existing contact-rendering decision", then conditionally includes the schema changes.
    - [SRC] The prototype README says U7 "decides whether the API returns a list". [CODE] `GuidanceResponse` currently has one `whoCanHelp` string.
    - [INFERENCE, high] Structured contacts are a reasonable implementation proposal, not an established contract. Both candidates allow the necessary change in their scope. Count that dependency explicitly; do not claim the extra is only an anchor-tag edit.

[INFERENCE, high] No additional wrong factual claim was established for C. Its lack of runtime proof is explicit, and most feasibility language is correctly marked as a proposal. The contact-contract wording above is a dependency clarification.

### Ranking-critical claims found correct

| Claim checked | Finding and evidence |
|---|---|
| The helper handoff fits the product and counteracts secrecy. | [SRC] `vision.md` "Who it's for" and "Open"; R00-F1; R01-F7; KB-F33. These support bringing in a trusted person, not proof that any particular share UI is usable. |
| The approved prototype is not yet implemented in the app source. | [CODE] `GuidanceForm()` still has first-name and helper fields together with the paste box. [SRC] Both prototype READMEs explicitly describe throwaway HTML. |
| One Gemini call carries all types; server writes contacts. | [CODE] `PLAYBOOK_PROMPT`, `askGemini()`, and `whoCanHelp()`. [SRC] D7 in the protocol. Prompt instructions forbid model-written contacts, but code does not enforce that ban on free-text fields. |
| Both names still go to Gemini; fallback logs can contain reply snippets. | [CODE] The prompt includes both name lines; `getGuidance()` logs `String(error).slice(0, 300)` after JSON or schema failure. [SRC] R03-F6/F8. |
| P4 currently accepts contacts echoed from the paste. | [CODE] `contactsIn()` excludes input phones and hosts from `foreign` and records them in `echoed`. Export and link checks must be stricter. |
| Forced failures can be checked without Gemini. | [CODE] The route accepts `TEST_FAILURE_HEADER`; `getGuidance()` evaluates `failAs(forced)` instead of `askGemini()` when supplied. Production browser request interception is therefore a valid proposed technique. |
| Playbook contacts support bounded call actions. | [SRC] The playbook has two voice-helpline numbers, a separate 7726 forwarding instruction, and hours on the DOJ record. [CODE] The current formatter flattens contacts and special-cases 7726. |
| The playbook contains conditional after-action content. | [SRC] Ten scam types have `ifActed` entries; `not_a_scam` has none. [CODE] The prompt uses those entries only when the person says they acted. This does not prove unstated-action frequency. |
| Quota and storage constraints favor the selected two extras. | [SRC] R03-F9/F10 and KB-F26 record the observed shared limits and their uncertainty. R04-F1/F3 record pausing and no automatic backups. [INFERENCE, high] Neither selected handoff needs new model generation or saved messages. |
| Mobile and accessibility evidence supports large, tested controls. | [SRC] R02-F1/F3/F6/F7; KB-F34/F35. 44 by 44 is the chosen larger-target goal, not WCAG AA's universal minimum. |
| U5 did not prove real sharing, dialing, or target-device behavior. | [SRC] Refinement README "Limits of this check" records headless Chromium only and untested target fonts and browsers. C correctly separates stubs from device proof. |

[EXP] Pattern-probe results: A and B each matched six of the twelve scam fixtures and none of the three legitimate fixtures. Both matched the grandparent fixture. A missed its secrecy phrase; B matched it. B's printed three extra-sentence results also reproduced. These are deterministic fixture observations from one local run, not accuracy estimates.

## 4. Recommended base

[INFERENCE, high] Choose C, criterion by criterion:

- **R1:** Its strongest distinction is that correct recovery advice for a stated loss is mandatory, while a new omitted-action shortcut is optional. It also preserves the unresolved release decisions.
- **R2:** Its tags distinguish proposals from facts without turning code reading into execution evidence. It makes no unsupported claim of observed user behavior.
- **R3:** Its two selected extras connect the answer to a real person. Keep the preview under review because it adds interaction. Do not add the raw message by default to make sharing more useful.
- **R4:** Its export scope includes denied permissions, unsupported capabilities, manual copy, cancellation, and fallback. It names conditional schema work rather than assuming the skeleton already supports it.
- **R5:** It treats an echoed personal detail, a false "sent" confirmation, and an unassessed result as separate risks. It does not dismiss recovery misclassification as harmless.
- **R6:** It checks actual device behavior, synthetic unsafe contacts, focus return, and capability failures. It reuses answers rather than multiplying generation calls for UI verification.

[INFERENCE, high] C is the base for synthesis, not approval to build its proposal unchanged. Resolve export safety and contact plumbing in U7, and preserve the required-work ordering.

## 5. Recommended ranking and cut line

[INFERENCE, high] Build in this order while each one's own check passes; stop at the cut line. Required implementation, privacy and release decisions, contact safety, and quota controls come first. Run final P1-P8 on the resulting production app.

1. **Helper handoff. Source: C extra 1, with A and B grafts.**
   - [INFERENCE, high] Keep a readable note preview, explicit sharing or copying, no recipient preselection, no stored answer URL, no raw paste, and an explicit unassessed fallback note. Use A's "Can we talk about it?" ending and **Share with Maria** wording where appropriate. Do not imply delivery.
   - [INFERENCE, high] Export safety is a condition of shipping, separate from current P4. Generated text may contain personal details; the preview is not redaction. Do not rely only on the existing contact regexes. Use A's fixed, assessment-consistent invitation when a richer note cannot meet the export contract. Never hard-code the high-risk example for other risk states.
   - [INFERENCE, high] Pass only when high, genuinely ambiguous, low, and fallback results export the correct assessment status; unvetted callbacks and URLs do not pass through; cancellation and denied capabilities do not report success; focus and return work; and sharing or copying makes no new guidance request. Prove a native share sheet on a supported real phone without sending a message.

2. **Vetted tap-to-call. Source: C extra 2, with A and B contact details.**
   - [INFERENCE, high] Resolve voice-helpline IDs against the server playbook. Keep the number, purpose, and available hours visible. Leave 7726 as a forwarding instruction. Never infer destinations from model prose or the paste.
   - [INFERENCE, high] Include any needed response-contract migration in U7. Do not add tracking, helper-number collection, call services, or another model call.
   - [INFERENCE, high] Pass only when rendered destinations equal vetted records, a synthetic scam callback never becomes actionable, unsupported desktop handlers retain readable numbers, and a real phone presents the intended destination without a completed call during verification. Include keyboard, enlarged text, themes, and first-action position checks.

**Cut line after 2.**

3. **Omitted-action recovery shortcut. Source: C extra 3, informed by A extra 3.** [INFERENCE, high] Below the cut. It needs complete action-specific advice across assessed, unknown, and fallback states. A type-only disclosure is smaller, but it does not establish which action the person took. Required advice for a loss already described stays above every extra.
4. **No-AI warning-sign interaction. Source: C extra 4; compare A extra 4 and B extra 3.** [INFERENCE, high] Below the cut. The generic fallback already supplies a next step. A checklist adds choices; automatic keyword wording adds context and false-positive risks. The local probe supports those risks, not a third selected feature.
5. **Retained-input retry. Source: A extra 5; B and C rejections.** [INFERENCE, high] Below the cut. It adds a repeat-request path during a quota problem. Keep it separate from the approved **Check another message** reset and from D6's required decisions.

[INFERENCE, high] Stop after the helper handoff if call handling fails its check. Ship no extras if required work remains unresolved. Passing one optional feature never excuses a failed required predicate.

## 6. Grafts and exclusions

| Source | Port into C | Leave out |
|---|---|---|
| A | [INFERENCE, high] The short invitation, **Share with Maria** label, fixed fallback invitation, and unit cases with unsafe contacts in different generated fields. Keep the explicit 7726 exception and DOJ hours. | [INFERENCE, high] The blanket zero-call claim, regex-completeness assumption, wrong-type-is-harmless rationale, and recovery disclosure above the cut. Keep the fixed share wording conditional on the actual assessment state. |
| B | [INFERENCE, high] Explain that omitting the raw paste still permits echoed personal details. Test export separately from visible text. Preserve native-share cancellation with no false "sent" state. | [INFERENCE, high] **Send this to Maria**, which can imply the app sends; blind partial text scrubbing as the complete safety argument; zero-quota claims for AI submissions; substring-based vetoes of independently vetted contacts; and the warning-sign feature above the cut. |

[INFERENCE, high] Do not add same-tab website navigation as a third selected behavior inside tap-to-call. A raises a real answer-loss risk on Back, but a single-device cache result would not prove cross-browser retention. Keep existing vetted web destinations readable. If U7 makes them active, account for navigation and retained guidance there and check the actual behavior.

## 7. Open product calls

[INFERENCE, high] No new Andres-only decision is needed to rank these extras. The candidates converge on a helper handoff followed by vetted call actions. U7 can specify the implementation without another arena approval gate.

[SRC] Existing release calls remain open: personal data in pastes and regional availability under R03-F1/F3, plus the unconfirmed developer-location fact in R03-Q3. D3 and D6 remain plan decisions under the protocol. [INFERENCE, high] This verdict neither settles them nor treats README disclosure as a safeguard.

[INFERENCE, med] The untested product question is whether a helper can act on the short note. Observe a synthetic handoff before enlarging its scope. Failure should shrink or remove the extra, not default to forwarding the suspicious message or adding storage.
