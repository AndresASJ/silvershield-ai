# U6 candidate C: extras for Second Look

## Summary

- [INFERENCE, med] Build order: **1. Show the answer to someone you trust. 2. Tap a vetted helpline to call.** Cut after 2. Neither adds a model call or requires saved messages.
- [INFERENCE, med] Below the cut: **3. An explicit recovery shortcut when the person has already acted. 4. A no-AI warning-sign checklist.** These expand the advice paths and need more safety checks than the two handoff features.
- [SRC] Required work comes first, including U5 implementation, unresolved privacy and release decisions, contact safety, quota controls, and production P1–P8. See `docs/research/00-protocol.md`, R03-F1/F3/F6/F8, and `docs/research/prototypes/refinement/README.md`.
- [INFERENCE, high] If those required checks do not pass, ship no extras. A helper handoff is the only extra worth keeping if the cut must move up one place.

## Boundary

### Fixed approved design

- [SRC] Trusted-person-first onboarding with an equal **Skip this**, then paste or describe. No first-name or channel question. Compact guidance A retains labeled sections, risk in words, no risk scale, and the closing reassurance. AI-unavailable answers carry no risk label. `docs/research/prototypes/refinement/README.md`.
- [SRC] Identity 3, teal speech bubbles and humanist headings. **Screen colors** offers Device setting, Light, and Dark. Motion responds to taps and stops under reduced motion. No on-screen privacy notice. `docs/research/prototypes/refinement/README.md`.
- [SRC] D7 stays one `gemini-3.5-flash-lite` call with all vetted advice in the prompt and server-written contacts. No provider, model, or retrieval redesign. `README.md`, "How an answer is made".

### Required work before any extra

- [SRC] Implement the approved U5 screens in production. Keep the first action visible before secondary controls. Production is still the skeleton. `docs/research/prototypes/refinement/README.md`; `docs/research/arena/u6/brief.md`.
- [SRC] Remove both names from the Gemini prompt and echoed response details from error logs. Resolve personal data in pastes and regional availability in U7. The README disclosure changes none of those data flows. R03-F1/F3/F6/F8; refinement README, "Carry to the build". [INFERENCE, high] Sharing cannot stand in for these fixes.
- [SRC] Close the known P4 gap for numbers and links echoed from a paste. Add a real ambiguous fixture. Calls must lead with "Hang up", payments must be named, and category jargon must disappear. `docs/research/prototypes/README.md`, "Carry to U6 and U7"; R01-F4/F7; `docs/kb/voice.md`; U6 brief. [INFERENCE, high] Neither copying nor linkifying arbitrary answer text is safe before this work.
- [SRC] Decide D3 storage, including Screen colors after reload, and D6 anonymous abuse controls. Shared observed quota is 15 RPM, 250K input TPM, and 500 RPD, not a guarantee. R03-F9/F10; R04, "Implications and options". [INFERENCE, high] Extras must add no model calls and no dependency on Supabase availability.
- [SRC] Run the U5 phone checks for teal versus low-risk green, heading fallbacks on Android and Windows, and the action after a paste with the keyboard open. Complete P1–P8 on production, including browser flow, axe, keyboard, and README. Refinement README, "Limits of this check" and "Carry to the build"; protocol. [INFERENCE, high] New controls stay below the immediate advice and must pass the same accessibility checks.

### Optional extras considered

- [INFERENCE, med] Ranked: helper handoff, vetted tap-to-call, an explicit already-acted shortcut, and a no-AI checklist.
- [INFERENCE, med] Also considered: retry, conversational follow-ups, print or saved answers, screenshot input, education, read-aloud, community warnings, a risk score, and automatic reporting. Rejections appear below. Built-in accessibility, baseline conditional recovery advice, vetted contacts as readable text, and dark mode are not extras.

## Ranked extras

All behavior and scope below are proposals, labeled [INFERENCE]. Source tags establish the reason for each proposal, not proof that it works.

### 1. Show the answer to someone you trust

- [INFERENCE, med] Scenario: a worried person has the answer but the trusted person is elsewhere. They want help deciding what to do, without forwarding the suspicious link.
- [INFERENCE, med] Visible behavior: below **Who can help**, **Show this to Maria** opens a readable note preview. With onboarding skipped, it says **Show someone you trust**. The note contains Second Look's risk wording and immediate next step. The fallback explicitly says the message was not checked. It never implies a human reviewed it.
- [INFERENCE, med] The preview has **Share note**, **Copy note**, and **Back**. Native sharing opens only on a tap, with no preselected recipient. If unsupported, offer copy and selectable text. If clipboard access fails, select the text and explain how to copy it. Cancellation keeps the preview and never says "sent".
- [SRC] Why: vision.md calls for making it easy to show the helper what happened. R01-F7 supports talking to someone trusted to counter secrecy. R00-F1 includes families. [INFERENCE, med] A portable next step makes the named helper actionable across distance.
- [INFERENCE, high] Minimum complete scope: client preview and text export, plus the relevant README explanation. Use the current answer, not another generation. Do not attach the original paste, helper name, a screenshot, a query-string payload, or a public answer URL. No message history, recipient picker, address book access, SMS or email integration, and no new dependency.
- [INFERENCE, med] Feasibility: the planned result component replacing `src/app/guidance-form.tsx` owns the UI. Browser capabilities need runtime detection and real-device checks. No new endpoint, database, saved browser message, or model call. The exact component split belongs to U7, not this feature ranking.
- [INFERENCE, high] Risks: generated next steps can echo details even without attaching the paste. A preview is not a privacy guarantee. Export only the displayed primary guidance after the required P4 fix. Never build active links from arbitrary text. Sharing or copying moves text outside the app only on explicit action. No tracking or log of recipients or note text. Keep preview focus and a keyboard-operable return path. Sharing must not move the first advice down the result screen.
- [INFERENCE, med] Acceptance: on production, use an existing assessed result and a forced-fallback result. Open the preview, verify the note agrees with each displayed answer, and confirm no paste or helper name is attached. Cancel native sharing and return to the same result. Copy and paste the note into an isolated local scratch field. Disable share support, then clipboard permission, and verify both alternate paths still expose usable text without a false success. Opening, canceling, and copying produce no `/api/guidance` request. Check skipped onboarding, 200% text, keyboard, and both themes. No real message is sent during verification.
- [INFERENCE, med] Rank: best fit with the product's helper premise. It adds a distinct action after guidance while keeping the central answer unchanged. Build it first, then decide whether another extra still earns space.

### 2. Tap a vetted helpline to call

- [INFERENCE, med] Scenario: the helper is unavailable, or the person wants a human to talk to. Reading a number on the same phone and retyping it adds work.
- [INFERENCE, med] Visible behavior: the existing contact row becomes a large, plainly named **Call AARP** or **Call the National Elder Fraud Hotline** link. Keep its readable number, purpose, and any playbook hours visible. The device's call handler opens only after the tap. Never claim the call connected.
- [SRC] Why: KB-F14/F15 verify those helplines; R02-F3 supports larger targets. `docs/kb/scam-playbook.json` distinguishes telephone help from the 7726 text-forwarding instruction. [INFERENCE, med] A call action removes a transcription task without adding advice.
- [INFERENCE, high] Minimum complete scope: `tel:` rendering for vetted voice-helpline contact IDs, an accessible label with the destination, and browser checks. Do not turn 7726 into a call button. Keep bank advice as "the number on your card". Do not collect the helper's number or turn phone-like text in the message into links. No call service, phone lookup, new storage, or dependency.
- [INFERENCE, med] Feasibility: consume structured contacts from U7's existing contact-rendering decision. If needed, update `src/lib/guidance.ts`, `src/lib/playbook.ts`, `src/lib/get-guidance.ts`, and the result renderer to carry playbook contact IDs and fields. That baseline contact structure is required UI plumbing, not bonus scope. The extra is the tested call action. Model calls remain unchanged.
- [INFERENCE, high] Risks: converting an echoed scam number into a callable contact would worsen P4. Resolve IDs against the server's vetted file and never infer a call destination from generated prose. Preserve the displayed number if no call handler exists. No automatic call, analytics, or hidden dialing. Purpose and hours must prevent a reporting contact from looking like emergency help.
- [INFERENCE, med] Acceptance: on production with an existing scam result and the forced fallback, inspect each voice-call destination against its playbook record, then activate it on a real phone. Pass when the OS presents the intended dial destination. Cancel before placing a call. Verify 7726 retains forwarding instructions with no voice-call action, and a scam callback number never becomes actionable. On desktop without a handler, the readable number remains. Keyboard, focus, 200% text, both themes, and zero extra guidance requests must pass.
- [INFERENCE, med] Rank: narrowly bounded and useful for people without a helper. Second because calling a general helpline does not complete the named-helper handoff, and device behavior still needs proof.

### 3. An explicit recovery shortcut for something already done

- [INFERENCE, med] Scenario: the person pasted a suspicious request but did not mention that they already paid or shared a password. After reading the answer they realize that detail matters.
- [INFERENCE, med] Visible behavior: a secondary **I already paid or shared something** opens a choice of money, password, or personal details, with no free-text secrets field. Show one sourced action for that choice. Keep **Back to the guidance** and the helper available. Never change a low answer into an assurance about the action they took.
- [SRC] Why: R01-F9 says after-loss speed matters and recovery must not be promised. Playbook `ifActed` entries already contain bank, gift-card-company, password, and IdentityTheft.gov steps. [INFERENCE, med] Asking what action occurred is more reliable than guessing it from a message alone.
- [INFERENCE, high] Minimum complete scope: vetted choice-to-action content covering every offered choice, including unknown type and AI unavailable. Use existing playbook sources and server-provided advice. No bank details, amounts, password capture, victim history, report forms, or another AI call. Known "I already paid" facts in the original description must receive proper baseline advice regardless of whether this extra ships.
- [INFERENCE, med] Feasibility: a small explicit content mapping in `docs/kb/scam-playbook.json`, server response and schema changes, and a client branch in the result UI. No persistence. Unknown and fallback states must work without trusting a model classification.
- [INFERENCE, high] Risks: money, account access, and identity exposure need different next steps. An incorrect shortcut can delay the bank call. Do not promise recovery, turn an unassessed result into a verdict, or imply a report was filed. Require keyboard and screen-reader focus checks across each choice. All phone and web destinations remain playbook-only. New content is a larger safety burden than either handoff extra.
- [INFERENCE, med] Acceptance: on production, choose each offered action from high, low, and forced-fallback results. Verify the corresponding sourced next step, unchanged assessment status, and valid Back behavior with no new model request. Gift-card and bank-payment paths must name the right organization to contact without asking for its number. Separately verify baseline advice still handles a message that already describes a loss when this shortcut is absent.
- [INFERENCE, med] Rank: high potential benefit, below the cut because it expands advice beyond the message's stated facts and the selected UI. It is the first feature to reconsider after observed use, not a reason to postpone required after-loss wording.

### 4. A no-AI warning-sign checklist

- [INFERENCE, med] Scenario: Gemini is unavailable and someone wants a concrete reason to pause beyond the baseline's safe generic advice.
- [INFERENCE, med] Visible behavior: under the unchanged fallback, **Look at warning signs** opens optional plain questions about a payment request, secrecy, or pressure. A chosen sign reveals its vetted precaution. No selected signs still means "We have not checked this message", never an all-clear or risk level.
- [SRC] Why: R01-F4/F7/F8 support payment, secrecy, and pressure precautions. Refinement README carries this as a candidate. [INFERENCE, med] Self-reported signs avoid making a keyword match look like an assessment.
- [INFERENCE, high] Minimum complete scope: curated questions and precautions, one small client flow, and fallback interaction checks. No regex scam classifier, scoring, automatic verdict, keyword telemetry, storage, or model call. Keep the generic fallback immediately useful without opening the checklist.
- [INFERENCE, med] Feasibility: the fallback component and vetted playbook content. It adds an advice branch but no backend service. It supplements the backend answer and never replaces the required real endpoint.
- [INFERENCE, high] Risks: a person can miss a sign, and educational messages can discuss the same signs. A checklist must not claim detection or weaken P3/P6. Extra questions can distract someone who should hang up or call their bank. Keep contacts vetted and all text readable with keyboard and enlarged text. Do not store answers.
- [INFERENCE, med] Acceptance: from production forced failure, open the checklist, select each sign, select none, change choices, and go Back. Every path retains an unassessed status and safe next step. Use both a scam description and a harmless discussion of gift cards. Neither gets an asserted assessment from the checklist. No new guidance request occurs. P6 must pass with this control ignored.
- [INFERENCE, med] Rank: last because the baseline already gives safe advice during failure. This adds reading and choices at the exact moment the app has less information.

## Cut line

- [INFERENCE, med] Build 1, then 2, only after the required work passes. Stop after 2. Each feature must pass its own production check before adding another feature. A failed helper handoff check means fix or remove that feature, not skip its check to add tap-to-call.
- [INFERENCE, high] The two selected features move an existing answer toward a real person. Neither needs another classification, persistent message record, or public sharing service. Keeping that boundary avoids a second advice system beside the required backend.
- [INFERENCE, med] Do not build 3 or 4 in this submission. Recovery branching changes what advice must be complete. The fallback checklist changes what people can mistake for an assessment. Baseline wording, P4, and P6 deserve that safety work first.
- [INFERENCE, high] If required work fails, move the cut above 1. If the second feature cannot pass real-device call handling, stop after 1 and leave the vetted numbers readable. Do not advertise an untested call action.

## Rejected ideas

- [INFERENCE, high] Automatic retry and a prominent **Try again** on fallback: another request can repeat the same quota failure and compete with the safe next step. Keep the baseline manual return-to-input route. [SRC] R03-F10 records the shared per-minute constraint. A retry would require a separate D6 decision, not a hidden extra call.
- [INFERENCE, med] Conversational follow-ups for vague descriptions: additional model calls, more sensitive text, and another UI mode. The baseline can admit uncertainty and direct independent verification. [SRC] R00-F5 supports questions as a product pattern, but R03-F1/F10 constrain this implementation. A real ambiguous fixture is required regardless.
- [INFERENCE, high] Keyword-based fallback verdicts: "gift card" can occur in a warning or an ordinary shopping message. Rules would need negation and context, yet could still look like an assessed result. The fourth-ranked checklist avoids that claim but remains below the cut. [SRC] Protocol P3/P6; `vision.md`, "Never".
- [INFERENCE, high] Saved result links, server history, and a helper dashboard: expose message-derived advice through a bearer link or require identity. No demonstrated retrieval need outweighs storage and access-control scope. [SRC] R04-F1/F3/F4 and `vision.md`, "What we're not building".
- [INFERENCE, med] Print and PDF export: useful if a helper sits beside someone without a smartphone, but copying a short note covers more of the immediate handoff without print layout and mobile print-dialog checks. No PDF service or download is needed for the chosen scope. [SRC] R02-F7 establishes that not everyone has a smartphone, without proving demand for print.
- [INFERENCE, med] Screenshot upload, OCR, microphone recording, and speech transcription: more personal data and new failure paths in input, transport, and permissions. Describe-it input is already required. [SRC] KB-F5; R03-F1/F7. No evidence here shows these inputs beat the approved flow.
- [INFERENCE, med] App-specific read-aloud and font-size controls: browser text resizing and assistive technology must work first. A new speech control adds audio privacy, pronunciation, and stop/resume behavior. Do not present these controls as a substitute for P7. [SRC] R02-F1/F2/F6.
- [INFERENCE, med] A lesson library, quizzes, or scam statistics on the result: extra reading before action conflicts with the moment served. The first action already explains the relevant precaution. [SRC] `vision.md`, "The moment we serve"; R02-F5/F6.
- [INFERENCE, high] Community alerts and a personal vulnerability score: require data collection or another judgment scale without helping with this message's immediate next step. Never fabricate nearby warnings, reports, or affected-user counts. [SRC] KB-F7 describes SilverShield's features, not evidence to copy them; `vision.md`.
- [INFERENCE, high] Automatic reports, outbound texts, email sends, or calls: violate the explicit-action boundary and imply completion the app cannot promise. A vetted reporting link in baseline guidance is different from filing a report. [SRC] U6 brief, external side effects; `docs/kb/voice.md` rule 9.
- [INFERENCE, high] Adding a privacy notice as an extra, adding a database to show full-stack work, or reopening the identity and theme choices: none addresses an open D5 need. [SRC] Refinement README records approved choices; R04 option D rejects stored messages without user benefit. Required release fixes remain required.

## Proposed checks

- [INFERENCE, high] Add browser coverage for the two selected extras to the U7 production flow. Reuse an answer already obtained during P1 or fixture verification. Assert no new `/api/guidance` request during preview, copy, share cancellation, or call handoff. Do not duplicate the Gemini fixture run just to render the same answer again.
- [INFERENCE, high] Add a synthetic contact-safety case with a message-supplied callback number and URL. Verify neither becomes a call target or active exported destination. Check visible contacts, actual `href` values, and exported text, not just the JSON response. A negative control with an invented contact must fail this check. Preserve the required P4 tightening rather than relying on the old input allowlist.
- [INFERENCE, high] Exercise high, genuinely ambiguous, low, and AI-unavailable results in export checks. The ambiguous fixture is baseline work. These checks add parity between the displayed and exported advice, not a new expected verdict. Fallback export must keep the absence of assessment explicit.
- [INFERENCE, high] Browser capability controls need deterministic local tests for unsupported share, rejected clipboard access, cancellation, and manual selection. Prove their actual production equivalents on supported phones where possible. A browser stub proves error handling, not an OS share sheet or dialer. Use a synthetic paste and an isolated scratch field. Never send to a real person or place a real call for a pass.
- [INFERENCE, high] Repeat the first-action position check after adding secondary actions. Run keyboard, focus return, native controls, enlarged text, light/dark contrast, and reduced-motion checks. Preserve the approved layout and avoid action labels that imply a message was sent or a call completed.
- [INFERENCE, med] No extra model fixture is needed for tap-to-call itself. If recovery or the checklist moves above the cut later, first add the choice matrix described in its acceptance check, including unknown and fallback states, a harmless mention of payment, and an omitted action. Test those deterministic branches without Gemini.
- [SRC] P1–P8 remain the release checks, and the README must explain extras and storage. `docs/research/00-protocol.md`. [INFERENCE, high] This arena proposal runs none of those checks and claims no app behavior as verified.

## Uncertainty

- [INFERENCE, med] Biggest uncertainty: whether the remote helper can do anything useful with a short risk-and-next-step note without seeing the original message. The KB supports trusted-person involvement, but it does not test this exact transfer. A model-written next step can also carry personal details, so excluding the paste does not make the exported note anonymous.
- [INFERENCE, med] What changes rank 1: watch an older adult open the preview and let a helper read it on a separate device, using a synthetic example. If they need instructions to share, assume a reply service exists, or cannot identify the next step, shrink the UI to a readable/copyable note or move the cut above it. Do not add raw-message sharing by default to rescue the concept.
- [SRC] U5 checked headless Chromium, not real Safari, Android, or screen readers. Refinement README, "Limits of this check". [INFERENCE, med] Native sharing and call handling therefore remain feasibility questions until exercised on actual target devices. A missing device check is unverified, never a pass.
- [INFERENCE, med] The recovery shortcut could outrank both handoff features if observed users repeatedly reveal an omitted payment or credential disclosure only after the answer. Existing loss evidence supports taking that possibility seriously, but it does not show this omission frequency. [SRC] R01-F6/F9.
- [INFERENCE, high] Any U7 resolution that leaves the personal-data or regional release problem unresolved moves the cut above all extras. A polished sharing flow cannot settle those release questions. [SRC] R03-F1/F3 and its "Implications and options".

## Alternatives considered

- [INFERENCE, med] **No extras.** Strongest alternative because required work is substantial and no bonus earns credit by itself. Reject as the default ranking because a helper handoff directly advances the vision without another model call or saved record. Keep no extras as the outcome whenever baseline checks fail.
- [INFERENCE, med] **Only helper handoff.** Prefer this if the result screen becomes crowded or device call handling remains unverified. Two selected extras are justified only because the second makes existing vetted contact information actionable and serves people who skip naming a helper.
- [INFERENCE, med] **Only tap-to-call.** Smallest addition, but a helpline is not the familiar person the approved onboarding asks about. It leaves that product premise at the level of a reminder. [SRC] `vision.md`, "Who it's for"; R01-F7.
- [INFERENCE, med] **Recovery-first.** Addresses potentially greater harm, but needs an explicit action taxonomy, conditional advice, and complete unknown/fallback paths. Baseline already has an obligation to respond properly when a loss is stated. Do not count that obligation as an extra. [SRC] Playbook `ifActed`; R01-F9.
- [INFERENCE, med] **Resilience-first with a no-AI checker and retry.** Reject because safe generic failure advice is already required by P6, while rules can look like a second assessment and retries spend shared quota. The selected handoff features remain useful even in fallback without pretending an assessment happened. [SRC] Protocol P6; R03-F10.

