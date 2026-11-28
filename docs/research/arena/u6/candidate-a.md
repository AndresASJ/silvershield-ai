# U6 arena: candidate A

Go-beyond features (D5) for Second Look, ranked, with a cut line. Feature selection only; nothing here is built.

## 1. Summary

The answer already tells the person who to turn to ("Talk to Maria before you do anything.") and which helpline to call. The strongest extras make that one step easy to take, add no model calls, and store nothing. Build in this order while each one's own check passes:

1. **Share with your trusted person.** A button on the answer that hands a short, plain summary to the phone's share sheet (or copies it), so "Talk to Maria" becomes one tap. The shared text holds no phone number or link outside the playbook. If the answer has one, even one echoed from the paste, the share uses fixed text instead.
2. **Tap to call the vetted helplines.** Playbook phone numbers become `tel:` links with their hours; nothing the model wrote is ever linked.
3. **"Already paid, clicked or shared something?"** A collapsed section on scam answers that shows that type's vetted after-loss steps and the DOJ Elder Fraud Hotline, with no second model call.

**Cut line after 3.** Below it, only if every required item and P1–P8 already pass:

4. The AI-unavailable answer names the warning sign it can see without AI (gift cards, bail, wire, crypto).
5. **Try again** on the AI-unavailable answer keeps the message instead of clearing it.

None of the five adds a Gemini call, a dependency or stored data. Required work (section 2) comes before all of them.

## 2. Boundary

### Fixed, approved design (not ranked)

- Grounding D7: one `gemini-3.5-flash-lite` call per message; the prompt carries all vetted advice; the server writes every phone number and address [SRC] `docs/research/00-protocol.md` D7; [CODE] `src/lib/get-guidance.ts` lines 88–111.
- U5: onboarding B (trusted person's name with an equal **Skip this**, then the tightened paste-or-describe screen, no first name, no channel question); compact guidance A with labeled sections, risk in words, closing line "You did the right thing by checking.", no risk label on the AI-unavailable answer; Identity 3 "Talk it over"; dark mode with **Screen colors**; motion only on a tap, off under reduced motion [SRC] `docs/research/prototypes/refinement/README.md`.
- No on-screen privacy notice; the README is the disclosure [SRC] same file, "No privacy notice on the paste screen".

### Required work (above every extra)

| Item | Source | How it constrains extras |
|---|---|---|
| Build the U5 design in production; production is still the skeleton | [CODE] `src/app/guidance-form.tsx` | Every extra lives inside compact A. Extras 1–3 attach to its "Who can help" section, so they wait for it |
| Stop sending first name and helper name to Gemini | [CODE] `get-guidance.ts` lines 104–105; [SRC] R03-F6 | Extra 1 uses the helper name only in the browser, so it adds no new flow to Gemini |
| No echoed message details in fallback logs | [CODE] `get-guidance.ts` line 165; [SRC] R03-F8 | Extra 4 must log sign ids only, never matched text |
| Personal data in pastes, regional restriction | [SRC] R03-F1, R03-F3 | Extra 1 must not forward the pasted message itself (section 3.1) |
| P4 gap: an answer may repeat a number or link from the user's own message | [SRC] brief; [CODE] `scripts/check-fixtures.ts` lines 99–110 count a contact echoed from the paste as `echoed`, not `foreign`, so P4 passes it | Extra 1 forwards text to a third person, so it can't lean on P4: it needs its own stricter rule (zero contacts outside the playbook, section 3.1), whatever U7 decides. Extra 2 never links model text |
| A real medium fixture | [SRC] `docs/research/prototypes/README.md` "Carry to U6 and U7" | Extras 1 and 3 need their checks run on a medium answer too |
| Wording checks: "Hang up" first for calls, name the payment to refuse, no jargon or category names | [SRC] `docs/kb/voice.md`, R01-F4, R01-F7 | Extra 3 shows playbook lines verbatim, so the same wording pass must cover `ifActed` lines |
| D3 persistence (incl. whether Screen colors survives reload) and D6 quota/abuse controls | [SRC] R04 D3 table; R03 "For D6" | Extra 5 adds a way to send another request; D6's limit has to cover it. Remembering the helper's name across visits is a D3 call, not an extra |
| U5 build checks: teal vs low-risk green on a real phone, heading font fallback, **Get guidance** after a real paste with the keyboard open | [SRC] refinement README "Carry to the build" | Extras 1 and 3 add controls below the next step; the same real-phone pass must confirm the next step still shows first |
| Calm static waiting message | [SRC] refinement README "Carry to the build"; R02-F6 | Also covers extra 5's retry |
| P1–P8 on production (P1 browser run, P7 axe and keyboard, P8 README) | [SRC] `00-protocol.md` Phase A | Every extra's new control must pass P7 |

### Optional extras considered

Share with the helper; tap-to-call; after-loss steps; no-AI warning signs on the fallback; **Try again**; follow-up questions for vague descriptions; community warnings or a risk score like SilverShield's SPI; one-click FTC report; screenshot upload; read aloud; example messages on the paste screen; Spanish; a saved history of checks; anonymous usage counts shown to anyone; asking for the helper's phone number; sending the answer by email or SMS from the server. Sections 3 and 5 rank or reject each.

## 3. Ranked extras

### 3.1 Share with your trusted person

- **Scenario.** The older adult has just read "Talk to Maria before you do anything." Maria isn't in the room. The scammer told them not to tell anyone, and they may still be on edge or on the line (R01-F7). Explaining the message to Maria from memory is the hard part.
- **Visible behavior.** Below the contacts and above the closing line, one secondary button: **Share with Maria** (or **Share with someone you trust** when skipped). On a phone it opens the phone's own share sheet with a short text; the person picks Maria and presses send themselves. Where the browser has no share sheet, the same button copies the text and the button's line below says, in static text, "Copied. You can paste it into a message to Maria." The shared text is the risk line, "What it is", "What to do now", and "Can we talk about it?". If any model-written line holds a phone number or web address that isn't a playbook contact, the whole share switches to fixed text: "I checked a message with Second Look. It said: High risk. This is very likely a scam. Can we talk about it?" (the risk line is the app's fixed heading, not model text). On the AI-unavailable answer it reads "Second Look couldn't check a message I got. Can you look at it with me?" No app link, no logo, no tracking.
- **Evidence.** vision.md says the app "makes it easy to show them what happened" and leaves "share button" open for U6 [SRC] `docs/kb/vision.md` "Who it's for", "Open". Talking to someone you trust breaks the scam; scammers say not to [SRC] R01-F7, KB-F33. SilverShield serves "the families … who check alongside them" [SRC] R00-F1. Identity 3 was chosen because it shows "you and the person you check with" [SRC] refinement README. Third-party reports show higher median losses, so the helper's involvement matters [SRC] R01-Q1.
- **Minimum complete scope.** One client component on the answer view, plus one pure function, `shareText(answer, helperName)`. It builds the text from the response fields and the helper name already held in the browser, then scans the whole result for phone numbers and hosts. If anything is not a playbook contact (echoed from the paste or not), it returns the fixed text instead. The phone and host detectors move out of `scripts/check-fixtures.ts` into `src/lib/` so the app and the checker use the same code. `navigator.share({ text })` when present, else `navigator.clipboard.writeText`. Out: the pasted message itself (it may hold the scam's link and personal data, R03-F7; "What it is" already names the trick); any server endpoint; email or SMS sent by the app; a share URL or stored answer; asking for Maria's phone number.
- **Dependencies and feasibility.** No storage, no model call, no new package. Touches the answer component the U5 build writes, a new `src/lib/` module holding `shareText` and the phone and host detectors, and `scripts/check-fixtures.ts`, which imports those detectors instead of its own copy [CODE] `check-fixtures.ts` lines 76–97. Web Share needs a secure context; production is HTTPS [INFERENCE, high]. Which desktop browsers lack `navigator.share` is not checked here [INFERENCE, low]; the copy path covers them either way.
- **Risks.** Abuse: none, nothing reaches the server. Contacts: P4 accepts a number or link echoed from the user's own message [CODE] `check-fixtures.ts` lines 99–110. On screen the person can see the number came from their message. Forwarded to Maria, the same number reads like the app's advice. Every model-written field can carry one: `whatItIs`, `nextStep` and `moreSteps`. Dropping one field isn't enough, so `shareText` checks the whole payload and falls back to fixed text. That holds whether or not U7 closes the P4 gap. Helper name stays in the browser (R03-F6 direction). Accessibility: a real `<button>`, 44 px tall, keyboard reachable; the "Copied" line is in a polite live region and doesn't move or fade on its own (R02-F6). Safety: nothing is sent without the person pressing send in their own app (brief rule). Placement: below the next step, so P1's first-action-above-the-fold result from U5 must hold after the button is added.
- **Acceptance check (pass/fail).** Two parts.
  - *Unit test, local, no model call:* `shareText` on hand-built answers. (1) A clean high answer returns the full text. (2) The same answer with the tech-support fixture's callback number 1-844-555-0177 in `nextStep` returns the fixed text. (3) The same with that number in `moreSteps`, and (4) a non-playbook host in `whatItIs`, return the fixed text too. (5) An answer naming only playbook contacts (877-908-3360, 7726, reportfraud.ftc.gov) returns the full text. Pass when every case returns the expected form and no case's output contains a phone or host outside the playbook.
  - *Browser, production,* at 390x844 with `navigator.share` stubbed to record its argument: enter Maria, submit the grandparent fixture, press **Share with Maria** with the keyboard. Pass when (a) `share` is called once; (b) the text is either the full form built from the rendered fields or the fixed form, and contains "Can we talk about it?"; (c) the pasted message's full text is not in it; (d) it contains zero phone numbers or hosts outside the playbook, with no exception for numbers echoed from the paste; (e) no network request fires on the press. Repeat for the tech-support popup fixture, whose message carries a callback number, with the same zero-unvetted rule. Repeat with `share` removed: clipboard holds the same text and "Copied" appears. Repeat with **Skip this**: label reads "someone you trust". Repeat on a forced-fallback answer (local, key unset): the fixed AI-unavailable text is shared. Then on one real phone: the share sheet opens and nothing is sent until the person presses send.
- **Why first.** It acts on the strongest-evidence part of the answer, it's the one open item vision.md hands to U6, it costs no quota, and it shows the product idea ("talk it over") in one tap.

### 3.2 Tap to call the vetted helplines

- **Scenario.** A person on a phone reads "AARP Fraud Watch Network Helpline: 877-908-3360." and has to copy eleven digits into the dialer with shaky hands and a scammer possibly still calling back.
- **Visible behavior.** In "Who can help", each playbook phone number is a link: tapping 877-908-3360 opens the phone's dialer with the number filled in; the person still presses call. The DOJ hotline shows its hours next to the number ("Monday to Friday, 10 a.m. to 6 p.m. Eastern"). Web addresses are same-tab links labeled by name ("ReportFraud.ftc.gov"). The 7726 line stays plain text: it's a forwarding instruction, and a `tel:` or empty `sms:` link would do the wrong thing.
- **Evidence.** Phone scams cost older adults most ($3,000 median) [SRC] R01-F3, KB-F30; 79% of people 65+ have a smartphone [SRC] R02-F7, KB-F35; dexterity declines and targets should be large [SRC] R02-F1, R02-F3; phone numbers written the way people dial them and links that say where they go [SRC] voice.md "Formatting"; same-tab links [SRC] R02-F6. Hours are already in the playbook [EXP] `jq '.contacts[] | select(.hours)' docs/kb/scam-playbook.json` → only `doj-elder-fraud-hotline` has hours.
- **Minimum complete scope.** The response carries contacts as a list built by the server from the playbook (`name`, `phone`, `url`, `hours`, `use`) instead of one string (the U5 layout already shows a list; U7 may make this change anyway, [SRC] prototypes README "Carry to U6 and U7"). The client renders `phone` as `<a href="tel:+1…">` and `url` as a link. Out: linking any number or address that appears in model-written text; a `tel:` link for the helper (we don't collect a number); click tracking.
- **Dependencies and feasibility.** No storage, no model call, no package. Touches `whoCanHelp()` in `get-guidance.ts` (lines 88–96, [CODE]), the `GuidanceResponse` schema in `src/lib/guidance.ts` and `scripts/check-fixtures.ts`, which reads contacts from answer text today and must read the list.
- **Risks.** Safety: a mis-tap could open the dialer, but the person must still press call [INFERENCE, med: iOS and Android dialers need a second tap; not checked on devices here]. P4: only playbook numbers ever become links, so the check is structural. Same-tab web link: leaving for ReportFraud.ftc.gov may lose the answer when they come back, because nothing is stored. The check below decides it.
- **Acceptance check (pass/fail).** On production: for a high, a medium and a low answer, every `a[href^="tel:"]` matches a playbook `phone`, every `a[href^="http"]` host matches a playbook `url`, and no other link exists in the answer. Locally with the key unset, the same holds for the AI-unavailable answer (the test-failure header can't be set from the page). Each link is at least 44 px tall and reachable by Tab. On one real phone, tapping the AARP number opens the dialer with 877-908-3360 and places no call. Then tap ReportFraud.ftc.gov and press Back: pass if the answer is still there; if not, ship the web address as plain text and log it (no storage added for this).
- **Why second.** Smallest change with a direct effect on the most expensive channel. It's below sharing because the helper is the step with the stronger evidence, and the dialer saves seconds while the share replaces an explanation.

### 3.3 "Already paid, clicked or shared something?"

- **Scenario.** Most people check before any loss (R01-F6), but some paste the message after they've already bought the gift cards or typed a password. The pasted message rarely says so, so the answer gives prevention steps that are too late.
- **Visible behavior.** On a scam answer (any type with after-loss steps), a collapsed section under "Who can help": **Already paid, clicked or shared something?** Opening it shows that type's vetted "if you already acted" steps word for word, as a numbered list, then "If you lost money" with the DOJ National Elder Fraud Hotline (833-372-8311, its hours, tap to call if 3.2 is built). It opens only when pressed. It never appears on a low answer or the AI-unavailable answer. It starts with no blame: the closing line stays "You did the right thing by checking."
- **Evidence.** After a loss, speed matters and recovery is unlikely; push one fast call and don't promise money back [SRC] R01-F9. No blame [SRC] R00-F2, users.md "After a loss". Losses are larger for 80+ ($2,000 median) [SRC] R01-F6. The FTC refers older adults with significant losses to the DOJ hotline [SRC] R01-F9; its use line is "Call if you are 60 or older and may have lost money to a scam" [SRC] `scam-playbook.json` contact `doj-elder-fraud-hotline`, KB-F15. Ten of eleven types already have 1–3 vetted after-loss lines; `not_a_scam` has none [EXP] `jq -c '.types[] | {id, ifActed: (.ifActed|length)}' docs/kb/scam-playbook.json`. The prompt uses them only when the person says they acted [CODE] `get-guidance.ts` line 47.
- **Minimum complete scope.** The server adds `ifActed: string[]` to AI answers, copied from the playbook entry of the type Gemini picked (server-written, not model-worded), plus the DOJ contact. The client renders a native disclosure (`<details>` or a button with `aria-expanded`). Out: asking "did you pay?" as a question that changes the model call; a separate after-loss flow; any promise of recovery.
- **Dependencies and feasibility.** No storage, no model call, no package. Touches `askGemini()` return, `GuidanceResponse`, the answer component, and the P4 scan in `check-fixtures` (the `ifActed` lines mention IdentityTheft.gov and ic3.gov, both playbook hosts).
- **Risks.** Safety: a wrong type gives wrong after-loss steps; the reviewers don't grade accuracy, but the lines are all generic enough to be harmless (call your bank, change your password) [INFERENCE, med]. Duplication: if the person did say they paid, the answer may already show one of these lines. Acceptable. Accessibility: one more control on the answer; collapsed, below the next step, keyboard operable; opening it moves nothing above it. Voice: some lines say "right away"; the required wording pass covers them.
- **Acceptance check (pass/fail).** On production: grandparent fixture → the control is present and collapsed; Enter opens it; it shows "If you already paid, contact the company you paid through…" and 833-372-8311 with hours. Pharmacy fixture (low) → control absent. Forced fallback → control absent. Every phone and host inside passes P4. axe reports no new violation.
- **Why third.** It serves the most costly moment the app sees and needs no extra call, but fewer people are in it than in the moments 3.1 and 3.2 serve, and it adds a control to the answer screen.

### 3.4 The AI-unavailable answer names the sign it can see (below the cut)

- **Scenario.** Gemini is rate-limited (15 requests a minute shared by every visitor and test run; peak use already hit 20 [SRC] R03-F10). The grandparent message comes in. Today the person sees generic advice [SRC] STORY.md U2 "Edge case explored".
- **Visible behavior.** Still no risk label. If the message mentions something on a short list, the answer adds one or two sourced lines under "We couldn't check this message just now.", for example "Your message mentions gift cards. Real companies and government offices never ask to be paid with gift cards." It says what the message mentions, not what it means. When nothing matches, the answer is exactly today's; it never says "no warning signs found".
- **Evidence.** Payment method is the most reliable sign the person can still refuse [SRC] R01-F4, KB-F32, FTC gift card page. A throwaway probe over the 15 fixtures: naive patterns for gift cards, wire/crypto, arrest/bail/warrant, secrecy and remote access matched 6 of 12 scam fixtures and none of the 3 legitimate ones; the secrecy pattern missed "not to tell his mother" [EXP] `node /tmp/ss-u6-signs.mjs` (local file read, no network).
- **Minimum complete scope.** A pure server function in `get-guidance.ts` from message to sign ids, each mapped to one sentence restating a playbook `signs` line; `fallbackAdvice()` adds them. Logs record sign ids only. A `fallbackSigns` field per fixture and a harness predicate.
- **Risks.** A miss must look like today's fallback, never like reassurance (P3 spirit). False positives on real alerts (a bank text mentioning a wire) must say only what the message mentions. Keeping message text out of logs (required R03-F8 work) must land first.
- **Acceptance check.** `check-fixtures` on production with each forced failure: grandparent shows the gift card line; jury-duty shows the arrest line; pharmacy, bank and code fixtures show no sign line; no fallback carries a risk.
- **Why below the cut.** Reviewers see it only when the quota trips. It's the best fallback upgrade, but the fallback already names gift cards and the helper.

### 3.5 **Try again** keeps the message (below the cut)

- **Scenario.** The AI-unavailable answer says "You can try Second Look again in a few minutes." [CODE] `get-guidance.ts` line 152. In compact A, **Check another message** clears the box [SRC] refinement README "Measured results", so retrying means pasting again.
- **Visible behavior.** On the AI-unavailable answer only: **Try again** resends the same message once per press, shows the static waiting message, then the new answer. No countdown, no automatic retry.
- **Scope and risks.** Client only; the message is already in memory. One request per press, so it never doubles calls quietly, but it adds a path to repeat requests during a rate limit; the D6 limit must cover it. Out: auto-retry, backoff timers.
- **Acceptance check.** Locally with `GEMINI_API_KEY` unset (every answer falls back): press **Try again** → exactly one POST with the same message; the box text is unchanged. On production, the `x-second-look-test-failure` header can't be set from the page, so this check is local plus a keyboard pass on production.
- **Why last.** Small and kind, but it only matters during a failure, and it touches the quota.

## 4. Cut line

**After 3.3.** Build 3.1, then 3.2, then 3.3, each only after every required item in section 2 is done and each only while its own check passes. Stop at the line even if time remains; spend leftover time on the required real-phone and P7 passes.

Why there:

- All three above the line attach to one section of the approved answer, "Who can help", and turn its words into an action the person takes themselves: message the helper, call a helpline, find the after-loss steps. They tell one story the reviewers can see in a single run, and the README can explain them in a paragraph [INFERENCE, med].
- None adds a model call, a dependency, a stored record or a new endpoint. 3.2 and 3.3 change the response contract, which the U5 build is likely to reshape anyway for its contacts list [INFERENCE, med].
- 3.4 and 3.5 only show when Gemini fails. They are real improvements, but the current fallback already passes P6 and already names gift cards and the helper [CODE] `get-guidance.ts` lines 142–156. Building them before 3.1–3.3 would polish a screen most visitors never see.
- If time runs short, cut from the bottom: 3.3, then 3.2. 3.1 alone is a complete answer to vision.md's open question. If even 3.1 doesn't fit after the required work, ship no extras; the required list is long and judged on the same screens.

## 5. Rejected ideas

| Idea | Why not |
|---|---|
| Follow-up questions for a vague description (KB-F5, R00-F5) | A second model call per vague message against 15 requests a minute shared by everyone (R03-F10); a multi-turn state the approved one-action screens don't have; and its payoff is answer accuracy, which the reviewers don't grade. The prompt already sends unsure cases to "medium" [CODE] `get-guidance.ts` line 43 |
| Community warnings ("31 people near you got this") or a risk score like SilverShield's SPI (KB-F7) | Needs stored messages or hashes plus location (R04 option D), and a demo with no users would show zero or invented counts. vision.md keeps both out unless they add something; here they'd copy SilverShield badly |
| One-click FTC report, prefilled | ReportFraud.ftc.gov is a JavaScript app with no documented prefill (KB INDEX "Tried and not saved"); filing for the person breaks "we don't file reports for them" (voice.md rule 9). The link in 3.2 covers it |
| Screenshot upload with Gemini reading the image | Screenshots carry more personal data than a paste (R03-F1, R03-F7), cost more input tokens per call, and add a file path to test. "Describe it" already serves people who can't copy (R02-F7) |
| Read the answer aloud (browser speech) | iOS and Android already offer spoken screen content [INFERENCE, med]; adds a second control and sound to the answer (R02-F6); voice quality varies by device and can't be checked on production |
| Example messages on the paste screen | Clutters the one-action screen and could confuse a worried person ("did I get this?"). Put three fixture messages in the README for reviewers instead |
| Spanish | The playbook and voice are vetted in English only; a translation would need its own sourcing and checks. DOJ's hotline already offers Spanish (KB-F15) |
| Saved history of past checks | Storing messages is option D, rejected in R04: personal data, no accounts to show it to, Supabase pausing and no backups (R04-F1, R04-F3) |
| Usage counts shown in the app | No user moment. Anonymous counts (R04 option B) are a D3/D6 question for the README, not a feature |
| Ask for the helper's phone number so the app can call or text them | More personal data in onboarding (R02-F8), reopens the approved D1 screen, and invites an automatic send. 3.1 lets the phone's own contacts do it |
| Server sends the answer by email or SMS | Needs a sending service (free-tier and deliverability unknown), handles a third party's address, and is an external side effect the app would perform |
| Remember the helper's name across visits | Useful, but it is a D3 persistence decision already on the required list. Ranking it here would double count it |
| A "how it reached you" chip to tailor "Hang up" | Reopens the approved paste screen (U5 rejected the channel question). The required wording check gets calls to lead with "Hang up" |

## 6. Proposed checks

- **Answer-strings P4 scan.** Extend `scripts/check-fixtures.ts` so P4 scans every server string in the response (contacts list from 3.2, `ifActed` from 3.3), not only the text fields it reads today. Same allowlist.
- **Structured contacts predicate (3.2).** For each answer, every contact's phone and URL must equal a playbook entry exactly. Prove it in `check-harness` with a stub that returns one foreign contact.
- **Browser script on production** (one file, run after P1): stubs `navigator.share`, records its argument, checks 3.1's (a)–(e) with zero unvetted contacts in the payload; collects every `<a>` in the answer and checks 3.2's link rule and 44 px height; opens 3.3 with the keyboard. Each submit is one Gemini call, so it runs sequentially and spends five calls (high, medium, low, the tech-support popup, and one with Skip this); forced-fallback cases run locally.
- **Share-text unit test (3.1).** The five `shareText` cases in 3.1, run with plain Node on hand-built answers, so the echoed-contact path is tested without relying on Gemini to echo one.
- **Medium fixture.** 3.1 and 3.3 need a medium answer; the required U7 fixture covers it, so no extra fixture.
- **If 3.4 is built:** a `fallbackSigns` field on each fixture and a harness predicate run with every forced failure, including the three legitimate messages as false-positive guards.
- **One real phone pass** shared with the required U5 build checks: share sheet opens, dialer opens with no call placed, Back from a web link.

## 7. Uncertainty

- **Whether reviewers read 3.1 and 3.2 as "beyond the baseline".** They are small. I rank them on the user's moment, not on how impressive they look. If the judge weighs visible ambition, 3.3 or 3.4 would move up. I'd still keep them below 3.1.
- **Which browsers reviewers use.** On a desktop without `navigator.share`, 3.1 shows the copy path, which is less striking. Desktop support for the Web Share API isn't checked here [INFERENCE, low].
- **Whether tapping a same-tab web link loses the answer.** It depends on the browser's back-forward cache [INFERENCE, med]. The 3.2 check settles it on a real phone; the fallback is plain text, not storage.
- **How often the share falls back to fixed text.** Any answer that repeats a number or link from the paste gets the fixed share text. If U7 doesn't stop the model echoing contacts, scam texts with callback numbers will often share only the risk line. That's safe but thinner. I haven't measured the echo rate; the saved runs in `fixtures/runs/` would show it without new calls.
- **How often fallbacks happen in review.** If the per-minute limit trips often (fixture runs during review, several reviewers at once), 3.4 and 3.5 matter more than 3.3, and I'd swap 3.3 below the line for 3.4.

## 8. Alternatives considered

- **No extras, all effort on the required list.** Valid and close. The required list is long, and the reviewers grade the same screens. I didn't pick it because vision.md leaves one product question to U6 (how the helper is brought in), and 3.1 answers it at no quota or storage cost. If required work runs late, this is the fallback plan (section 4).
- **Failure-first: 3.4 and 3.5 above the line.** Strong craft story (the harness already forces each failure on production) and the quota makes failures likely under load. Rejected as the lead because it improves a screen that should be rare, while 3.1–3.3 change the answer every visitor sees.
- **One headline feature: follow-up questions, like SilverShield.** Closest to their product (KB-F5), but it spends a second model call, adds multi-turn state, and aims at accuracy. Rejected (section 5).
- **Use Supabase so the stack is complete: anonymous counts or saved checks.** Persisting to show a database is what the brief warns against; the D3 decision covers counts if D6 needs them.
