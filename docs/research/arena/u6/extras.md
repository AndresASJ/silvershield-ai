# U6 outcome: ranked extras for Second Look (D5)

Synthesis of the U6 arena, 2026-11-28. Base: candidate C. Grafts from A and B, informed by the judge's verdict. How it was picked, the scores and the provenance of each part are in `synthesis.md` in this folder. This file is the result U7 plans from. Nothing here is built, and no behavior below is run-proven in the app unless a line says `[EXP]`.

This is the one canonical U6 outcome. A separate, unpublished draft reached the same ranking and cut line and is superseded; `synthesis.md` records how the two met and what was taken from it.

Tags follow the brief: `[SRC]` KB claim, note or file; `[CODE]` source read, not executed; `[EXP]` something run, with the command; `[INFERENCE, low|med|high]` reasoning.

## Current submission status

Andres cut E1 and E2 from this submission and started B13 on 2026-11-28. Both remain future work; neither is waiting on checks. The ranking and acceptance criteria below preserve U6's historical proposal. The trusted-person reminder already prompts a handoff. Demand for a separate share note is unvalidated, and it could forward an incorrect model verdict. Core quality comes first.


## Summary

Required work comes first and is never an extra (next section). Then, in this order, while each one's own check passes:

1. **Share with your trusted person.** The answer gets a **Share with Maria** button that shows a short note and hands it to the phone's share sheet, or copies it. The note never carries the pasted message, the helper's name, a link or a phone number.
2. **Tap to call the vetted helplines.** The AARP and DOJ helpline numbers in "Who can help" become `tel:` links built from the playbook, never from model text or the paste.

**Cut line after 2.** Below it, not built for this submission: a recovery shortcut for someone who already acted, a no-AI warning-sign line or checklist on the AI-unavailable answer, and **Try again** that keeps the message.

Neither extra adds a Gemini call, stored data, an endpoint or a package. Zero extras is the right outcome if the required work isn't done.

## Required work, ahead of every extra

From the U6 brief, section "Work that is required, not optional". None of it is ranked, none of it may fall below the cut, and passing an extra never excuses a failed required check.

| Required item | Source | What it means for the extras |
|---|---|---|
| Build the approved U5 design in production (onboarding B, tightened paste screen, compact A with "You did the right thing by checking.", Identity 3, Screen colors, tap-only motion) | [SRC] `docs/research/prototypes/refinement/README.md`; [CODE] `src/app/guidance-form.tsx` is still the skeleton | Both extras live in compact A's "Who can help" section, so they wait for it |
| Stop sending the first name and the helper's name to Gemini | [CODE] `src/lib/get-guidance.ts` lines 104–105; [SRC] R03-F6 | Extra 1 uses the helper's name only in the browser, on the button label |
| Keep echoed message details out of fallback error logs | [CODE] `get-guidance.ts` line 165 logs `String(error).slice(0, 300)`; [SRC] R03-F8 | Neither extra logs anything |
| Decide personal data in pastes and the regional restriction | [SRC] R03-F1, R03-F3 | Extra 1 moves model-written text off the device on a tap; see its risks |
| Close the P4 gap: an answer may repeat a number or link from the person's own message | [CODE] `scripts/check-fixtures.ts` `contactsIn()` counts such contacts as `echoed`, not `foreign` | Extra 1 can't lean on P4 and gets its own stricter rule; extra 2 links only playbook records |
| Add a real ambiguous fixture that yields a medium answer | [SRC] `docs/research/prototypes/README.md` "Carry to U6 and U7" | Extra 1's note is checked on a medium answer too |
| Wording checks: calls lead with "Hang up", name the payment to refuse, no jargon or category names | [SRC] `docs/kb/voice.md` rules 2–3; R01-F4, R01-F7 | Extra 1 repeats two model lines; the same wording pass covers them |
| Correct advice when the message already says money was paid or a code was shared | [CODE] `get-guidance.ts` line 47 uses "If they already acted" steps only when the person says so; [SRC] R01-F9 | This is baseline, not the below-cut recovery shortcut |
| D3 persistence (including whether Screen colors survives a reload) and D6 quota and abuse controls with no auth | [SRC] R04 D3 options; R03-F10 | Neither extra stores anything or adds a request, so neither presumes a D3 or D6 answer |
| U5 build checks: teal brand vs low-risk green on a real phone, heading font fallback on Android and Windows, **Get guidance** after a real paste with the keyboard open, a calm static waiting message | [SRC] refinement README "Carry to the build" | Both extras add controls below the next step; the same phone pass confirms the next step still shows first |
| P1–P8 on production, including the P1 browser run, the P7 axe run and keyboard pass, and the P8 README | [SRC] `docs/research/00-protocol.md` Phase A | Every new control is in the P7 run; the README's "beyond the baseline" section lists only extras that passed |

Fixed and not reopened: D7 one-call grounding with `gemini-3.5-flash-lite` and server-written contacts, the approved U5 design above, and no on-screen privacy notice (the README is the disclosure, and that changes no data flow).

## 1. Share with your trusted person

**Scenario.** An older adult has just read "Talk to Maria before you do anything." Maria isn't there. The scammer said not to tell anyone, and explaining the message from memory is the hard part. Also the low-risk case: "If you're unsure, show it to Maria." [SRC] R01-F7, KB-F33; [CODE] `whoCanHelp()` in `get-guidance.ts`.

**Minimum complete behavior.**

- Below the contacts in "Who can help", one secondary button: **Share with Maria**, or **Share with someone you trust** after **Skip this**. Not "Send": the app sends nothing.
- Pressing it opens a panel under the button, on the same answer, headed "Your note". The panel shows the exact note text, one action and **Back to the answer**. The action is **Share** when the browser has `navigator.share`, and **Copy** when it doesn't. Focus moves to the panel heading; **Back to the answer** returns focus to the button.
- **Share** opens the phone's share sheet with the note. The person picks Maria and presses send in their own app. Cancelling leaves the panel open and says nothing.
- **Copy** writes the note to the clipboard and shows a static line in a polite live region: "Copied. You can paste it into a message to Maria." If the clipboard refuses, the note text is selected and the line says "Select the note above and copy it." It never says "Copied" or "Sent" when that isn't true.
- The note, by answer state:

  | State | Note |
  |---|---|
  | AI answer, model lines pass the contact rule below | "I checked a message with Second Look." / the app's fixed verdict line / "What it is: ‹whatItIs›" / "What to do now: ‹nextStep›" / "Can we talk about it?" |
  | AI answer, either model line fails the rule | "I checked a message with Second Look." / the app's fixed verdict line / "Can we talk about it?" |
  | AI unavailable | "Second Look couldn't check a message I got. Can you look at it with me?" No risk words. |

  The fixed verdict line is the app's heading for that state, from voice.md: "High risk. This is very likely a scam.", "Medium risk. Be careful with this one." or "Low risk. This looks like a normal message." It is never a hard-coded high-risk line.
- **Contact rule.** `whatItIs` and `nextStep` go into the note only if neither holds anything that looks like a phone number, short code or web address, vetted or not. The note carries no contacts at all, so the rule doesn't need an allowlist. It is deliberately broader than the P4 checker: after dollar amounts ("$3,000", "$25.00") are set aside, any run of three or more digits once spaces, dots, dashes, parentheses and plus signs are ignored (so 911, 7726, a 1234 short code and 877-908-3360 all trip it), or a scheme, `www.`, or a dotted name ending in two or more letters in any script. When in doubt it drops to the fixed note, which is safe and thinner. It is not redaction, and nothing is partly scrubbed.
- Out: the pasted message; the helper's name in the note; `moreSteps`; the contacts list; any link back to Second Look; a stored answer or share URL; a server route; recipient preselection; collecting Maria's number or email; any automatic send.

**Evidence.** vision.md left exactly this open ("onboarding field, share button, or both") and says the app "makes it easy to show them what happened" [SRC] `docs/kb/vision.md` "Who it's for", and "Open" as of commit dbeb65c. Talking to someone you trust breaks the scam, and scammers tell older adults not to [SRC] R01-F7, KB-F33. SilverShield serves "the families and organizations who check alongside them" [SRC] R00-F1. Identity 3, which Andres chose, stands for "you and the person you check with" [SRC] refinement README. 79% of people 65+ own a smartphone [SRC] R02-F7, KB-F35.

The contact rule's cost on real answers: across 50 saved AI answers from U3 and the wording pass, no `whatItIs` or `nextStep` line trips it and no row has an echoed contact, so every one of those notes would take the full form [EXP] `node docs/research/arena/u6/lead-probe.mjs` over `fixtures/runs/u3-production-lookup.json`, `u3-C-lookup-onecall-run{1,2}.json` and `u3-wording-production.json` (local file read, no network). These answers predate the U5 build, so the rate can change.

The rule catches what the checker misses: on `Call +44 20 7946 0018.`, `Text your sign-in code to 12345.`, `Open https://пример.рф.`, `Forward the text to 7726 (SPAM).`, `Text STOP to 1234.` and `Call 911 if you are in danger.`, the checker's `PHONE` and `HOST` regexes find nothing and the broader rule trips on all six, while sentences with "$3,000", "$10,000", "$25.00" or "10 a.m." pass [EXP] `node docs/research/arena/u6/lead-probe.mjs`, 18 of 18 hand-written cases as expected. The cases were written alongside the rule, so this shows feasibility, not coverage.

**Dependencies and feasibility.** No storage, no model call, no new package. Touches the compact A answer component that the U5 build writes, and one new pure function in `src/lib/` that builds the note from the response and the browser-held helper name. Depends on two required items: names out of the prompt (the label uses the browser copy) and the medium fixture (to check the medium note). It doesn't wait on the P4 fix, because its rule is stricter than P4 either way. The Web Share API needs a secure context and a user gesture; production is HTTPS and the share happens on a tap [INFERENCE, high]. Which browsers lack `navigator.share` isn't checked here; the copy path covers them [INFERENCE, med].

**Risks.**

- Personal details. Dropping the paste doesn't make the note anonymous: the model is told to name "the main warning sign in their message" and may name the company [CODE] `SYSTEM_INSTRUCTION` in `get-guidance.ts`, so a company, an amount or a relative's name can come through. The panel shows the exact text before anything leaves, the person picks the recipient, and the README's "Privacy and limits" section must say the note can include such details. Nothing new goes to Google.
- Contacts. A number or address the rule misses, such as a spelled-out number, would reach Maria looking like advice. The note leaves out `moreSteps` and every contact, the model is told never to write one [CODE] `SYSTEM_INSTRUCTION`, and the required P4 fix narrows it further. Residual risk is low [INFERENCE, med].
- Implied sending. "Share" and the share sheet make the person's own app the sender. No "sent" state exists.
- Accessibility. Real buttons at least 44 px tall, keyboard reachable, visible focus, the live region doesn't fade or move on its own [SRC] R02-F3, R02-F6. The panel opening follows the tap-only motion rules and is still under reduced motion.
- Placement. The button sits below the next step and the contacts, so the U5 measure (first action above the fold) must still hold.
- Quota and abuse: none; nothing reaches the server.

**Acceptance check (pass/fail).**

1. *Unit, local, no model call.* The note builder on hand-built answers. Pass when: clean high, medium and low answers give the full form with the right verdict line; each of `1-888-555-0142`, `+44 20 7946 0018`, `12345`, `7726`, `911`, `chase-secure-verify.com/login` and `https://пример.рф` placed in `whatItIs`, then in `nextStep`, gives the fixed form; an answer naming only `877-908-3360` in `nextStep` also gives the fixed form; a line with only a dollar amount ("$3,000") keeps the full form; the fallback gives the unassessed text with no risk words; no output contains the pasted message or the helper's name.
2. *Production browser,* at 390x844 and 375x667, reusing answers already obtained in the P1 run where the harness allows; each fresh submission is one Gemini call, run one at a time. With `navigator.share` replaced by a recorder: on `grandparent-call-described` with Maria named, press **Share with Maria** and **Share** by keyboard. Pass when exactly one payload is recorded, it equals the panel text, it holds no phone, short code or address, and opening, sharing and cancelling fire no network request. Repeat on `tech-support-popup-described` (its message has 1-844-555-0177) and `bank-login-text` (a scam link), on the medium fixture, and on a low fixture. With `navigator.share` removed: **Copy** shows, the clipboard holds the same text, "Copied." is announced. With clipboard permission denied: no "Copied", the note is selected, the select line shows. With **Skip this**: the label reads "someone you trust". On a forced-fallback answer (failure header added by request interception, no Gemini call): the unassessed note. Each run in light and dark and at 200% text, with the next step still above the fold.
   Budget: at most five fresh Gemini calls (grandparent, tech-support popup, bank login, medium, low), none if the P1 run's answers are reused. Every forced-fallback case adds a request header instead of calling Gemini.
3. *One real phone* (iPhone or Android) on production: the share sheet opens with the note, cancel leaves the panel, nothing is sent. Screenshot. No device run means NOT VERIFIED, and the extra doesn't ship.

**Why first.** It answers the one product question vision.md hands to U6, at the point where the scam depends on silence, with no quota or storage cost. The helper has the strongest evidence of anything in the answer.

## 2. Tap to call the vetted helplines

**Scenario.** A person on a phone reads "AARP Fraud Watch Network Helpline: 877-908-3360." and has to retype ten digits into the dialer, maybe with a scammer calling back. Or they skipped the helper and want a person to talk to now.

**Minimum complete behavior.**

- In "Who can help", each playbook voice helpline is a link that shows its name and number as people dial it: the AARP helpline 877-908-3360 and the DOJ National Elder Fraud Hotline 833-372-8311, which also shows "Monday to Friday, 10 a.m. to 6 p.m. Eastern". Tapping opens the phone's dialer or call prompt with the number filled in; the person still presses call. The app never says a call connected.
- The AI-unavailable answer's AARP line gets the same link.
- Forward-a-text-to-7726 stays a plain instruction: neither `tel:` nor `sms:`.
- Web addresses (ReportFraud.ftc.gov, IC3, IdentityTheft.gov) stay readable text in this extra. Whether they become links, and whether the answer survives Back, is a separate U7 call with its own check.
- Links are built from playbook contact records the server resolved. Nothing in model text or the pasted message ever becomes a link.
- Without a call handler (most desktops), the readable number is still there.
- Out: a link for the helper (we don't collect a number), `sms:` links, call services, click tracking, another model call.

**Evidence.** Phone scams cost older adults most, $3,000 median [SRC] R01-F3; the vetted advice is to call a number you trust [SRC] R01-F8; dexterity declines and larger targets help [SRC] R02-F1, R02-F3; numbers written the way people dial them [SRC] voice.md "Formatting". The playbook has exactly two voice helplines, a separate 7726 entry, and hours only on the DOJ record [EXP] `jq -c '.contacts[] | {id, phone, url, hours}' docs/kb/scam-playbook.json`. Both numbers are verified [SRC] KB-F14, KB-F15. Today the server flattens contacts into one `whoCanHelp` string and special-cases 7726 [CODE] `whoCanHelp()` in `get-guidance.ts`.

**Dependencies and feasibility.** No storage, no model call, no package. Needs contacts as a list of playbook records in the response, not one string. U7 decides that for the U5 layout, which already draws contacts as a list [SRC] prototypes README "Carry to U6 and U7". If U7 keeps the string, this extra includes the change: `GuidanceResponse` in `src/lib/guidance.ts`, `whoCanHelp()` and `fallbackAdvice()` in `get-guidance.ts`, and the P4 reader in `scripts/check-fixtures.ts`. That contract change is counted here, not hidden.

**Risks.**

- Safety. The one serious hazard is a scam callback number made tappable. Resolving links from playbook records, never by pattern-matching rendered text, closes it.
- Accidental taps open the dialer. Whether every phone asks before dialing is not checked [INFERENCE, med]; the device check below settles it for one phone. A free helpline doesn't make a surprise call harmless, so the check must show a prompt.
- Purpose. Each number keeps its use line and the DOJ hours, so a reporting line doesn't read as emergency help.
- Accessibility. The link text is the name and the number, at least 44 px tall, visible focus, keyboard reachable.
- Privacy, quota, abuse: none.

**Acceptance check (pass/fail).**

1. *Harness.* Each contact in each response equals a playbook record exactly. Proven with a stub that returns one foreign contact, which must fail.
2. *Production browser* on a high, a medium, a low and a forced-fallback answer, reusing obtained answers where possible. Pass when every `a[href^="tel:"]` in the answer is `tel:+18779083360` or `tel:+18333728311`, the 7726 line has no link, no other `tel:` or `sms:` link exists, and each link is at least 44 px tall and reachable by Tab. On `tech-support-popup-described` and `ssa-suspended-text`, whose messages carry 1-844-555-0177 and 1-877-555-0113: neither number appears in any `href`. Light and dark, 200% text, next step still above the fold.
3. *One real phone* on production: tapping the AARP link shows 877-908-3360 in the dialer or call prompt; cancel; no call is placed. Screenshot. No device run means NOT VERIFIED, and the extra doesn't ship.

**Why second.** A small change once the contact list exists, aimed at the costliest channel. It ranks below sharing because the numbers are already readable and dialable by hand, while the note gives the helper something the page can't today.

## Cut line

**After 2.** Build 1, then 2, each only after the required work above is done and each only while its own check passes. Then stop, even with time left, and spend it on the required phone and P7 passes.

- Required work unresolved: ship no extras.
- Extra 1's check fails: fix it or remove it. Don't start extra 2 to make up for it.
- Extra 2's device check fails: ship extra 1 alone and leave the numbers as readable text. Don't advertise an untested call action.

Why there: both extras turn words already on the answer into an action the person takes themselves, add no model call, store nothing and need no new endpoint. Everything below the line adds a second advice path, more reading on a one-action screen, or another request during a quota problem. All three candidates and the judge put sharing first and tap-to-call second; they differed only on a third item, and none of the third items holds up (next section).

## Below the cut

These go to the README's "What we'd do next", each with its reason.

| Rank | Idea | Source | Why it stays out |
|---|---|---|---|
| 3 | Recovery shortcut for someone who already acted but didn't say so: **Already paid, clicked or shared something?** | C extra 3, A extra 3 | A type-only disclosure (A) shows the after-loss steps of whatever type Gemini picked, and a wrong type can leave out the call that matters: gift-card company, bank or password change [SRC] playbook `ifActed` for `prize_lottery`, `refund_renewal`, `phishing`. Doing it right means asking what the person did (C), a new advice branch for every state including unknown type and AI unavailable. No evidence shows how often people leave a loss out of the paste [SRC] R01-F6 covers loss rates, not that. Advice for a loss the message already describes stays required |
| 4 | No-AI warning signs on the AI-unavailable answer, as a keyword line (A, B) or a checklist (C) | A extra 4, B extra 3, C extra 4 | Only shows when Gemini fails. Keyword matching flags ordinary sentences: B's secrecy pattern matched "Never tell anyone your bank password." and its gift-card pattern matched a birthday-present sentence [EXP] judge's local run, `verdict.md` section 3 item 7. A checklist adds choices at the moment the app knows least. The fallback already names gift cards and the helper [CODE] `fallbackAdvice()` |
| 5 | **Try again** on the AI-unavailable answer that resends the same message | A extra 5 | Adds a repeat-request path during a rate limit, when another call mostly returns the same fallback [SRC] R03-F10. It isn't a zero-call feature. Any change to **Check another message** clearing the box is a U7 detail and must not change the approved reset silently |

## Rejected

| Idea | Raised by | Reason |
|---|---|---|
| Follow-up questions for vague descriptions | A, B, C | A second model call per vague message against 15 a minute shared by everyone [SRC] R03-F10; multi-turn state the approved screens don't have; its payoff is accuracy, which isn't graded |
| Stored answer link, saved history or a helper dashboard | A, B, C | Stores message-derived text in a free database that pauses and has no backups [SRC] R04-F1, R04-F3; a bearer link is a leak path; vision.md rules out a helper dashboard |
| Community warnings or a vulnerability score like SilverShield's | A, B, C | Needs stored or profiled data; a demo would show empty or invented counts [SRC] KB-F7; vision.md "What we're not building" |
| One-click or prefilled FTC report, or any automatic send or call | A, B, C | ReportFraud.ftc.gov is a JavaScript app with no documented prefill [SRC] KB INDEX "Tried and not saved"; we don't file reports for people [SRC] voice.md rule 9; external side effects need the person's own tap |
| Screenshot upload, OCR or voice input | A, B, C | More personal data to the unpaid tier [SRC] R03-F1, R03-F7; more tokens; new failure paths. Describe-it already covers people who can't copy |
| Read-aloud or in-app font controls | A, B, C | Phones already offer both; P7 and 200% reflow come first [SRC] R02-F1, R02-F6 |
| Spanish or other languages | A, B | Playbook and voice are vetted in English only |
| Example messages in the app | A, B | Serves reviewers, not the person; each try spends a shared call. Put three in the README |
| "I'm on a call right now" or a channel chip | A, B | Reopens the approved paste screen; the required wording check makes call answers lead with "Hang up" |
| Asking for the helper's phone number | A | More personal data in onboarding, reopens approved onboarding B, invites an automatic send |
| Remembering the helper's name, anonymous counts | A, B | D3 and D6 decisions, already required; counting them here would double count |
| Print or PDF export | C | Copying a short note covers the handoff without print layout checks |
| A privacy notice, a database to show the stack, or reopened identity or theme choices | C | Approved decisions and R04 option D; not open D5 needs |

## Checks the extras add

- A note-builder unit test (extra 1, check 1), plain Node, no model call.
- A harness predicate that each response contact equals a playbook record, proven with a foreign-contact stub (extra 2, check 1).
- One browser script on production, run after P1: a `navigator.share` recorder and a second pass without it, denied clipboard, the `href` collection, forced fallback by request interception. It reuses obtained answers where it can and runs fresh submissions one at a time.
- One real-phone pass shared with the required U5 build checks: share sheet, dialer prompt, no message sent and no call placed.
- No new fixture. The medium fixture is required work.

## Uncertainty and open calls

- **Whether a helper can act on the short note** is untested; the KB supports bringing in the helper, not this note's exact content [INFERENCE, med]. Try a synthetic handoff once it's built. If the note doesn't help, shrink or drop the extra. The note shares the answer, not the pasted message, by default; changing that default is a product call. If the helper needs the original, the only acceptable form is a second, explicit "Include the message" choice with its own contact handling, never a default and never storage (from B section 7 and the superseded draft).
- **Share and dialer behavior on real phones** is unchecked; U5 ran headless Chromium only [SRC] refinement README "Limits of this check". Both device checks gate shipping.
- **The contact rule's false-positive rate** after the U5 build. Saved answers never tripped it, but the build changes the prompt (names out, wording checks). A higher rate makes notes thinner, not unsafe.
- **The detector's patterns** belong to the U7 spec. `lead-probe.mjs` shows one rule that catches the judge's counterexamples; it is not proof of coverage.
- No new Andres-only decision is needed to rank these. Release calls stay open in U7: personal data in pastes and regional availability (R03-F1, R03-F3, R03-Q3), D3 and D6.
