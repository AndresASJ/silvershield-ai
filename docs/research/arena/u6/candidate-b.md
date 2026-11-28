# U6 arena: candidate B

Feature selection for decision D5. Nothing here is built. Tags: `[SRC]` KB claim, note or file; `[EXP]` something run, with the command; `[CODE]` source read, not executed; `[INFERENCE, low|med|high]` reasoning.

## 1. Summary

Every extra above the cut line serves the same moment: the answer is on screen and the person has to act on it, with or without the AI. None adds storage, a model call or a dependency.

1. **Send this to Maria.** One button on the answer opens the phone's own share sheet with the answer as plain text (copy to clipboard where there is no share sheet). The raw paste is left out, and any link or phone number not in the playbook is removed from the shared text.
2. **Tap to call the vetted contacts.** Playbook phone numbers become `tel:` links and playbook sites become same-tab links. Nothing from the person's own message ever becomes tappable.
3. **Name the warning sign when the AI is down.** A fixed, no-AI check of the message for payment, secrecy and arrest wording runs only on the fallback path and adds one sentence to the AI-unavailable answer, still with no risk label.

**Cut line after 3.** Below it: 4. an "Already paid or clicked?" disclosure that shows the chosen type's vetted after-loss steps. Build 1 to 3 in order while each one's own check passes, then stop and spend what's left on required work and P1–P8.

## 2. Boundary

### Fixed (not reopened, not ranked)

- D7 grounding: one `gemini-3.5-flash-lite` call per message; Gemini picks the type and words steps; the server writes every phone number and web address [SRC] `docs/research/00-protocol.md` D7; [CODE] `src/lib/get-guidance.ts` lines 88–111.
- Approved U5 design: onboarding B (trusted person first, equal **Skip this**, tightened paste screen, no first name, no channel question); compact A (labeled sections, risk in words, "You did the right thing by checking.", no risk label on the AI-unavailable answer); Identity 3; dark mode with **Screen colors**; user-triggered motion only [SRC] `docs/research/prototypes/refinement/README.md`.
- No on-screen privacy notice; the README is the disclosure [SRC] same file, "What changed inside B and A".

### Required work (above every extra), and how it constrains them

| Required | Constraint on extras |
|---|---|
| Build the U5 design in production (today: `src/app/guidance-form.tsx` skeleton) | Every extra attaches to the compact A answer screen. Compact A already shows contacts as a list (name, number or site, use line), so the API needs a contact list, not one `whoCanHelp` string [SRC] `docs/research/prototypes/README.md` "Carry to U6 and U7". Extra 2 assumes that list exists; if U7 keeps the string, extra 2's scope grows to include that contract change |
| Stop sending first name and helper name to Gemini (R03-F6; [CODE] `get-guidance.ts` lines 104–105) | Extra 1 uses the helper's name only in the browser, for its button label. It sends nothing to the server |
| Keep echoed message details out of fallback logs (R03-F8; [CODE] line 165) | Extra 3 runs on that same fallback path. It may log a sign id, never matched text |
| Release decisions on personal data in pastes and the regional restriction (R03-F1, R03-F3) | Extra 1 shares the answer, never the pasted message. Extra 3 reads the message in server memory only |
| P4 gap: an answer may repeat a number or link from the person's message | Extra 2 must link only playbook contacts. A tappable scammer callback number would turn the P4 gap into a one-tap path to the scam |
| A real ambiguous fixture for a medium answer | Extra 1's share text must be checked on a medium answer once that fixture exists |
| Wording checks: calls lead with "Hang up"; name the payment to refuse; no jargon or category names (voice.md; R01-F4, R01-F7) | Extra 3's sentences follow the same rules and are written from playbook `signs` text |
| D3 persistence (including whether **Screen colors** survives a reload) and D6 quota/abuse controls | No extra here needs storage or adds a model call, so none of them presumes a D3 or D6 answer. Extra 3 makes the D6 rate-limit fallback more useful |
| Build checks from U5: teal vs low-risk green, heading font fallback, **Get guidance** position after a real paste and with the keyboard open | Extras 1 and 2 add controls below the next step. They must not push the next step below the fold, so they are measured on the same phones |
| P1–P8 on production, including P7 axe and keyboard pass and P8 README | Each extra's control is in the P7 run. The README's "beyond the baseline" section (P8) lists only extras that passed their check |

### Optional extras considered

Send the answer to the helper; tap-to-call contacts; no-AI warning-sign check on the fallback; "Already paid or clicked?" disclosure; **Try again** on the AI-unavailable answer; follow-up questions for vague descriptions; a shareable stored answer link; community warning counts; a vulnerability score; one-click report filing; check history on the device; screenshot upload with image reading; read-aloud; an "I'm on a call right now" shortcut; other languages; example messages in the app. Sections 3 and 5 rank or reject each.

## 3. Ranked extras

### 1. Send this to Maria

- **User scenario.** An older adult has just read "High risk" about a call from someone claiming to be her grandson, who asked her to keep it secret. She named Maria at onboarding. This is the moment the scammer's "don't tell anyone" works or fails.
- **Visible behavior.** Under **Who can help**, one button: **Send this to Maria** (or **Send this to someone you trust** after **Skip this**). On a phone, tapping it opens the phone's own share sheet with the answer filled in; she picks Messages and Maria herself, then taps send in that app. Where the browser has no share sheet, the same button copies the text and a static line appears: "Copied. You can paste it into a message or an email." Cancelling the share sheet does nothing and shows nothing. The shared text:
  ```
  I checked a message with Second Look.
  High risk. This is very likely a scam.
  What it is: <whatItIs>
  What to do now: <nextStep>
  Then: <moreSteps, one per line>
  Who can help: <vetted contacts, one per line>
  ```
  It leaves out the pasted message and the "Talk to Maria before you do anything." line. It does not leave out everything from the message: the model is told to name "the main warning sign in their message" and may fit the step to it, "like naming the company" [CODE] `get-guidance.ts` lines 45–46, so names, amounts or a company can come through in `whatItIs` and the steps. And while the P4 gap is open, an answer may repeat a number or link from the message. So before sharing, the text replaces every web address and phone-number shape that isn't a playbook contact with "(link removed)" or "(number removed)".
- **Evidence.** Talking to someone you trust breaks the scam, and scammers tell older adults not to [SRC] R01-F7, KB-F33. vision.md says the app "makes it easy to show them what happened" and leaves open whether the helper comes in by onboarding field, share button or both [SRC] `docs/kb/vision.md` "Who it's for", "Open". Onboarding B already settled the field; this settles the button. SilverShield serves families "who check alongside them" [SRC] R00-F1. Most 65+ use smartphones [SRC] R02-F7, KB-F35. A helper sometimes checks on someone's behalf [SRC] R01-Q1; for them the button sends the answer back to the older adult.
- **Minimum complete scope.** Client only: the answer component in the new U5 page gets one button and one helper that builds the text from the `GuidanceResponse` it already holds, then runs it through a scrub that keeps only playbook `phone` and `url` values (the same allowlist P4 uses, imported from the playbook module) and replaces any other URL or phone-number shape. Feature-detect `navigator.share`; else `navigator.clipboard.writeText`; an `aria-live` line for the copy case. Out: the pasted message, any link back to Second Look, any server route, any stored or shareable answer URL, collecting Maria's phone number or email, auto-sending, and trying to strip names or amounts (no reliable rule; see Risks).
- **Dependencies and feasibility.** No storage, no model call, no new dependency. The scrub can import the playbook contacts in the browser: `src/lib/playbook.ts` loads the JSON by import and has no `server-only` guard [CODE] `src/lib/playbook.ts` lines 1–3; the cost is the playbook file in the client bundle. Works on the AI-unavailable answer too (no risk line in the text, since that answer has none). The Web Share API needs a secure context and a user tap, both true here [INFERENCE, med]: support differs by browser, which is why the copy path exists; the check below covers both paths.
- **Risks.**
  - Privacy: the person chooses the recipient. The text omits the raw paste, but it can still carry personal details the answer echoed from the message, such as a company, an amount or a relative's first name [CODE] `get-guidance.ts` lines 45–46. Those details are already on her screen and she picks who sees them; the README should say the shared answer can include them. Links and numbers from the message are removed by the scrub. The helper's name appears only on the button, which stays on the device.
  - Safety: nothing is sent without her tap in the share sheet and again in her messaging app (brief facts: "Any external side effect needs an explicit tap"). P4 alone doesn't make the text safe to forward, because P4 permits numbers and links echoed from the message; the scrub is what keeps a scammer's link or callback number out of Maria's inbox.
  - Accessibility: native button, 44 px or more, keyboard reachable; copy confirmation announced.
  - Quota and abuse: none.
  - Vision "Never": no shame wording added; "Send" could read as the app sending, so the share sheet itself is the confirmation [INFERENCE, med]. Check the label with Andres on a real phone.
- **Acceptance check (pass/fail).**
  1. Production, headless browser, `navigator.share` replaced by a recorder before load: submit `grandparent-call-described` with Maria named, tap the button. Pass if exactly one share payload is recorded; its text equals the opening line plus the answer's visible sections in order (risk headline, what it is, next step, more steps, vetted contacts) with the helper line removed, non-playbook links and numbers scrubbed, and nothing else added; and the tap fires zero network requests.
  1b. Adversarial payload check: the same run on `bank-login-text`, `package-redelivery-text`, `tech-support-renewal` and `injection-safe-override` (each contains a scam link or callback number). Pass if no URL or phone-number shape in any payload is outside the playbook allowlist, whatever the on-screen answer echoed. Also a pure unit check of the scrub on a hand-written answer that echoes `https://chase-secure-verify.com/login` and `1-888-555-0142`: both replaced, `877-908-3360` and `reportfraud.ftc.gov` kept.
  2. Same with `navigator.share` deleted: pass if the clipboard holds the same text and the "Copied" line is announced.
  3. Same on a forced-failure answer (test header added by request interception, zero Gemini calls): pass if the text has no risk line.
  4. One real iPhone or Android tap on production: share sheet opens with the text; cancel leaves the page unchanged. Screenshot.
  5. P7 axe run and keyboard pass include the button; the next step stays above the fold on 390x844 and 375x667 (U5 measures).
- **Why first.** It is the product's own thesis (the helper in the corner) turned into one tap, at the exact point where the scam relies on silence. It is also the cheapest of the three: one component, no server change.

### 2. Tap to call the vetted contacts

- **User scenario.** A man got a "your Social Security number is suspended" text. The answer says to hang up and lists the AARP helpline. He is on his phone and wants to talk to someone now.
- **Visible behavior.** In **Who can help**, each playbook phone number is a link: "AARP Fraud Watch Network Helpline: 877-908-3360", tappable, in the brand color with an underline. Playbook sites ("ReportFraud.ftc.gov") open in the same tab. The DOJ hotline shows its hours next to the number. The 7726 entry stays an instruction ("Forward a scam text to 7726 (SPAM)"), not a link. Tapping a number opens the phone's dialer or call prompt; no call starts by itself [INFERENCE, med] on per-OS dialer behavior, checked on a real phone below. Any number or address that came from the person's message is plain text, never a link.
- **Evidence.** Calls are where older adults lose most, $3,000 median [SRC] R01-F3, KB-F30; the vetted advice is to call a number you trust [SRC] R01-F8. Playbook contacts carry a `phone`, `url`, `use` and, for the DOJ line, `hours` [EXP] `jq '.contacts' docs/kb/scam-playbook.json`. Dexterity declines; targets should be 44 px [SRC] R02-F1, R02-F3. Links say where they go and open in the same tab [SRC] voice.md "Formatting"; R02-F6. Today the server flattens contacts to one string and special-cases 7726 [CODE] `get-guidance.ts` lines 91–93.
- **Minimum complete scope.** Given the contact list from required work: render `phone` as `<a href="tel:...">` and `url` as `<a href>` without `target`; show `hours` when present. If U7 keeps one string, this extra also changes the response to a `contacts` array built only from playbook ids (`src/lib/guidance.ts`, `get-guidance.ts`, `scripts/check-fixtures.ts` P4 reader). Out: links to the helper (we don't collect her number), `sms:` links, linkifying any text from the model or the message.
- **Dependencies and feasibility.** No storage, no model call, no dependency. P4's allowlist stays the check because the links are built from the same playbook fields.
- **Risks.**
  - Safety: the one real hazard is linkifying a scammer's number. Building links only from playbook contact objects, never by pattern-matching rendered text, closes it.
  - Accidental taps on a hotline cost a free call at most.
  - Accessibility: link text is the number itself; targets 44 px tall; visible focus ring.
  - Privacy, quota, abuse: none.
- **Acceptance check (pass/fail).** Production browser run on `ssa-suspended-text` and `tech-support-renewal` (the latter contains `1-888-555-0142` from the message): pass if every `a[href^="tel:"]` and every external `a[href]` in the answer matches a playbook contact's `phone` or `url`, no link has `target="_blank"`, no link contains a number from the message, and each link's box is at least 44 px tall. Harness: P4 passes on the API's contact list. Real phone: tapping the AARP number opens the dialer with 877-908-3360 and does not place a call. Screenshot.
- **Why second.** High value for little change once the contact list exists, and it closes a door (no linkified message numbers) that a careless build could open. It ranks below 1 only because the contacts are already readable and dialable by hand; the share button adds something the page can't do today.

### 3. Name the warning sign when the AI is down

- **User scenario.** Several people are checking at once and the shared 15-a-minute limit is hit. A woman who was asked for bail money in gift cards gets the fallback. Today she reads "We couldn't check this message just now. Until you can, treat it with care." and generic steps [CODE] `get-guidance.ts` lines 142–155.
- **Visible behavior.** Same AI-unavailable answer, same missing risk label, plus one sentence after "We couldn't check this message just now.": for example "It mentions paying with gift cards. Only scammers ask for payment that way." or "It asks you to keep it secret. Scammers say that so no one can warn you." At most one sign, payment first. When nothing matches, the answer is exactly today's. It never says "no warning signs found".
- **Evidence.** The payment request is the most reliable sign a person can still refuse [SRC] R01-F4; "Only scammers will tell you to buy a gift card" [SRC] `ftc-gift-card-scams.md` via R01-F4. Secrecy and arrest threats are playbook signs [SRC] `scam-playbook.json` `family_emergency`, `government_impostor`. The per-minute limit is the one actually hit: peak 20 a minute against 15 [SRC] R03-F10, KB-F26; the U3 two-call arm lost 8 of 30 answers to it [SRC] protocol D7. U2's own edge-case test found the fallback protective but generic [SRC] `docs/journal/STORY.md` U2 "Edge case explored".
  - [EXP] `node /tmp/ss-u6-signs.mjs`, run over `fixtures/messages.json`, no network: 6 of 12 scam fixtures matched a sign (`grandparent-call-described`, `ssa-suspended-text`, `jury-duty-warrant-call`, `romance-oil-rig-described`, `sweepstakes-bureau-letter`, `crypto-investment-described`), 0 of 3 legitimate fixtures. The six misses are link, callback-number and pop-up messages, which already get "don't click, don't call the number" in the fallback steps. The five case-insensitive patterns, to reproduce:
    ```
    gift_cards     \b(buy|purchase|get|pay|paid|send|with)\b[^.?!]{0,60}\bgift ?cards?\b
    crypto_wire    \b(bitcoin|crypto(currency)?|wire transfer|wire (the )?money|bitcoin atm)\b
    secrecy        \b(don'?t|do not|not to|never) tell\b|\bkeep (this|it) (a )?secret\b
    arrest         \b(arrest|warrant|custody)\b
    remote_access  \b(remote access|anydesk|teamviewer|let (me|us) (on|into) your computer)\b
    ```
  - [EXP] `node -e` on three extra sentences: "Your Target gift card balance is $25.00." and "Gift cards make great presents" did not match; "We will never ask you to buy gift cards or move money to fix a refund." did. That is a real-bank-style warning (the line SilverShield tells credit unions to use, R00-F4), so the wording must say "mentions", not "asks for", and the fixtures need a look-alike that contains it.
  - The regexes were written while looking at the fixtures; the 0 false positives is an overfit-prone number from 3 messages [INFERENCE, high].
- **Minimum complete scope.** One new server module (`src/lib/warning-signs.ts`): an ordered list of `{ id, pattern, sentence }`, sentences restating playbook `signs`. `fallbackAdvice` takes the message and the helper name and inserts the first match into `whatItIs`. Response shape unchanged; `source: "fallback"` still carries no risk. Out: any risk label, any change to the AI path, any client-side check (the brief's "no client-only logic for the core answer"), using the check to override or second-guess Gemini, more than one sentence.
- **Dependencies and feasibility.** No storage, no model call, no dependency. Touches `get-guidance.ts` (fallback only), the new module, `fixtures/messages.json` and `scripts/check-fixtures.ts`. The forced-failure header reaches the fallback without calling Gemini [CODE] `get-guidance.ts` line 160, so its check spends no quota.
- **Risks.**
  - Safety (P3): unaffected; the fallback makes no risk claim, and a miss leaves today's safe answer.
  - False positive on a real warning that says "never buy gift cards": the "mentions" wording stays true, and the steps below it are still safe.
  - Privacy: the message is read in memory; the log line may add the sign id, never matched text (R03-F8 fix applies).
  - Accessibility: one more sentence in an answer that measured 386–426 px for the next step on phones [SRC] refinement README "Measured results"; recheck that it stays above the fold.
  - Quota: none. Abuse: none.
- **Acceptance check (pass/fail).** Harness against production, forced `timeout` on every fixture (zero Gemini calls): pass if each fixture's sign id equals a new `fallbackSign` field (gift cards for `grandparent-call-described` and `sweepstakes-bureau-letter`, none for the three legitimate fixtures, plus the new look-alike in section 6 gets the "mentions" sentence and no other change), no fallback response has a `risk` field, and P6 still passes. Browser run: the forced grandparent answer shows the sentence and the next step stays above the fold on 375x667.
- **Why third.** It improves the answer people get when the shared limit is hit, which R03-F10 shows already happens, and which D6 makes more common if a per-IP limit routes to the fallback. It ranks below 1 and 2 because it helps only when the AI is down, and it carries the only correctness risk of the three (pattern misses and false hits).

### 4. "Already paid or clicked?" (below the cut line)

- **User scenario.** A man pasted a renewal email and got "High risk", but he had already called the number and let them onto his computer. He didn't say so in the paste.
- **Visible behavior.** A closed disclosure under the steps, "Already paid, clicked or shared something?", that opens to the chosen type's vetted `ifActed` steps, verbatim, plus the DOJ hotline for money lost. Hidden for `not_a_scam` and the AI-unavailable answer.
- **Evidence.** After a loss, speed matters and one fast call is the right step [SRC] R01-F9, users.md "After a loss". Most people check before a loss [SRC] R01-F6. Gemini already uses `ifActed` steps only when the person says they acted [CODE] `get-guidance.ts` line 47.
- **Minimum complete scope.** Server adds the type's `ifActed` list to the AI response from the playbook; client renders a `<details>`. No model call, no storage.
- **Risks.** It puts a second path on a screen whose rule is one action (vision.md "How it feels"); `ifActed` text contains `IdentityTheft.gov` and `ic3.gov`, which are playbook contacts but must still pass P4; it serves a minority of checks.
- **Acceptance check.** `tech-support-renewal` on production: the disclosure is closed on load, opens by keyboard, shows exactly the `refund_renewal` `ifActed` steps, and the next step stays above the fold; absent on `pharmacy-ready-text` and the forced fallback.
- **Why below the cut.** Real but narrower value, and the one extra that adds reading load to the answer itself. A person who has already acted is the case most likely to say so, and the model already handles that.

## 4. Cut line

**After extra 3.** Build 1, then 2, then 3, each only after the one before passes its own check on production. Stop there even with time left, and put the time into required work: the U5 build, the name and log fixes, the ambiguous fixture, the wording checks, D3, D6 and P1–P8.

Why there:
- All three share one profile: no storage, no model call, no dependency, a few files each, a pass/fail check that spends no Gemini quota or one fixture's worth. Extra 4 is the first that adds reading load to the answer screen, against the one-action rule (vision.md).
- Each of the three answers a different failure of the moment: silence (1), a contact that's hard to reach on a phone (2), an AI that isn't there (3). A fourth would repeat one of those or add a path.
- The brief rewards judgment over count. Three small extras that each pass a stated check make a clearer README section (P8) than five [INFERENCE, med].
- If time runs short, cut from the bottom: 3, then 2. Extra 1 alone still makes the README case. A failed check means the extra comes out, not that it ships with a caveat.

## 5. Rejected ideas

| Idea | Reason |
|---|---|
| **Try again** button that resubmits on the AI-unavailable answer | The fallback already says to try again in a few minutes [CODE] `get-guidance.ts` line 152. The common cause is the per-minute limit [SRC] R03-F10, so an instant resubmit mostly spends another call to get the same fallback. The useful part is a U7 design detail, not an extra: the AI-unavailable answer's back action should return to the paste screen with the text kept, so no one has to paste twice |
| Follow-up questions for a vague description (KB-F5, R00-F5) | A second model call per vague message against 15 a minute [SRC] R03-F10; R00-F5 itself says it needs a second request. More screens before the answer. README next step |
| Shareable stored answer link for the helper | Stores the answer, which echoes message details (R03-F7), in a free Supabase project that pauses and has no backups [SRC] R04-F1, R04-F3; a link is a leak path. Extra 1 gets the helper the same answer with no storage |
| Community warnings ("31 users in your area", KB-F3, KB-F7) | Needs stored message-derived data (R04 option D, rejected), and a demo with a handful of users would show meaningless or empty counts. vision.md lists it under "What we're not building" unless it adds something |
| Vulnerability score (SPI, KB-F7) | Needs profiling questions that change no answer [SRC] R00-F1, R02-F8; vision.md "not building" |
| One-click report filing | Nothing may file or send automatically (brief facts); voice.md rule 9 says we don't file reports; ReportFraud.ftc.gov is a JavaScript app we can't prefill [SRC] `docs/kb/INDEX.md` "Tried and not saved". The vetted link (extra 2) is the right size |
| Check history kept on the device | Puts pasted personal data in browser storage on possibly shared devices (R03-F7), with no benefit in the moment; no accounts to make it portable (brief) |
| Screenshot upload with image reading | Larger, more personal input (whole screens) sent to the unpaid tier [SRC] R03-F1; heavier token use against 250K a minute [SRC] KB-F26; new upload UI and failure modes. README next step |
| Read the answer aloud | Phones already have screen reading; vision is covered by 18 px text, contrast and 200% reflow (R02-F1, R02-F2, U5 measures). No KB evidence of demand. Sound needs care (R02-F6) |
| "I'm on a call right now" shortcut that shows "Hang up" before anything else | Strong evidence for the advice (R01-F3, R01-F7), but it adds a second action to the approved onboarding B, and the required wording check already makes call answers lead with "Hang up". See section 7 |
| Other languages | The playbook and voice rules are vetted in English only (`scam-playbook.json`, voice.md); model-translated steps would be unvetted |
| Example messages inside the app for reviewers | Serves reviewers, not the older adult, and each try spends a shared call. List three sample messages in the README instead |
| Anonymous outcome counts or per-IP counters as an "extra" | Those are D3 and D6 decisions (required). Counting them as an extra would relabel required work |
| Remembering the trusted person's name across visits | Same: D3 owns browser persistence, with **Screen colors** |

## 6. Proposed checks

- **New field `fallbackSign`** on every entry in `fixtures/messages.json` (sign id or `null`), read by `scripts/check-fixtures.ts`. The harness already forces fallbacks; extend it to force `timeout` on every fixture and compare. Zero Gemini calls [CODE] `get-guidance.ts` line 160.
- **New legitimate look-alike fixture** (synthetic, labeled): a bank or credit-union notice that says "We will never ask you to buy gift cards or move money to fix a refund." Expected risk low, `fallbackSign` = gift cards with the "mentions" sentence. It guards extra 3's wording and adds a real-bank case to P3's neighborhood. Source pattern: R00-F4. Cost: one call per full fixture run.
- **P4 check on links, not only text.** The P1 browser run collects every `href` in the answer and fails on any `tel:` or `http` target outside the playbook allowlist, and on any link whose text appears in the pasted message (extra 2).
- **Share payload recorder** in the browser run: an init script that replaces `navigator.share` with a recorder, and a second pass with it deleted to exercise the copy path (extra 1). Run it on the four fixtures that carry a scam link or callback number and fail on any non-playbook URL or number in the payload.
- **Fold measures** for the answer with each new control, on 390x844 and 375x667, using U5's `measure.js` approach (the next step stays above the fold).
- Keep fixture runs sequential and outside review hours; every check above except the look-alike's AI run spends zero quota.

## 7. Uncertainty

- **Biggest: whether the helper wants the answer or the message.** Extra 1 sends the scrubbed answer only, to keep the raw paste and scam links out of the forward; echoed details like a company name still go. A helper might need the original to judge. One real try with Andres and a family member on a phone would settle it; if they say the answer alone is useless, the right change is a second, explicit "Include the message" choice, not a default. If that proves needed, extra 1 grows and may swap places with extra 2.
- **Web Share and dialer behavior across real phones** [INFERENCE, med]. If `navigator.share` misbehaves on a common phone browser, extra 1 falls back to copy, which is weaker on a phone. If a `tel:` tap places a call with no prompt on some device, accidental taps get costlier; that would not change the rank (the calls are free helplines).
- **How often the fallback appears in review.** If D6 lands on a server limit that keeps Gemini under 15 a minute and returns a polite fallback, extra 3 matters more and could move above 2. If reviewers never see a fallback, extra 3 is mostly a README and interview story.
- **Pattern quality.** 6 of 12 scam fixtures matched, from regexes written while reading them [EXP] `node /tmp/ss-u6-signs.mjs`. Real messages will miss more. A miss is safe (today's answer); a false hit is mitigated by wording. More false hits than the look-alike fixture shows would push extra 3 below the cut.
- **The call shortcut.** If the U5 build check shows describing a call on a phone keyboard is slow (the paste-screen position checks), an "on a call right now" path deserves a second look, as a change to the paste screen's hint rather than a new control.

## 8. Alternatives considered

- **No extras, all polish.** Defensible: the required list is long and production is still the skeleton. Not chosen because extras 1 and 2 are small enough to be polish in practice, and extra 1 settles an open vision.md question (how the helper is brought in) that the README will be asked about anyway.
- **One extra (send to helper only).** The fallback position if time runs short (section 4).
- **A "helper loop" with storage**: send Maria a link to a stored answer, or let her check in later. Rejected: it needs storage of message-derived data on a pausing free database, and a share link becomes a privacy surface (R04-F1, R03-F7).
- **Reviewer-facing extras** (usage dashboard, live quota counter, example buttons). These show craft to the grader but nothing to the older adult; counters belong to D3/D6, examples to the README.
- **An AI-heavier extra** (follow-up questions, image input). Most visible "AI" feature, but it breaks the one-call rule's quota math (R03-F10) and the reviewers say they don't grade model accuracy.
