# R03: Gemini free-tier data use and limits

Unit U4, 2026-11-28. Feeds D4 (personal data in pastes, Gemini data use), D6 (quota and abuse with no auth) and the README privacy note.

Sources are saved under `docs/kb/vendors/sources/` (git-ignored). Account observations are in `r03-observed.txt` next to this file.

## What Google does with what we send

**R03-F1: On the unpaid tier, Google uses prompts and responses to improve its products, human reviewers may read them, and Google tells developers not to submit sensitive, confidential or personal information.**
- Reasoning: every message a person pastes into Second Look is sent to Gemini as a prompt. On this tier the paste can be used to train and improve Google's models, and a person at Google may read it. The terms say Google first disconnects the data from the Google account, API key and Cloud project before reviewers see it. That protects the developer's identity, not names or numbers inside the paste.
- Evidence: [SRC] https://ai.google.dev/gemini-api/terms (redirects to https://aistudio.google.com/docs/terms), "Gemini API Additional Terms of Service", effective March 23, 2026, section "Unpaid Services" > "How Google Uses Your Data": "Google uses the content you submit to the Services and any generated responses to provide, improve, and develop Google products and services and machine learning technologies"; "human reviewers may read, annotate, and process your API input and output"; "Do not submit sensitive, confidential, or personal information to the Unpaid Services." Accessed 2026-11-28. (`gemini-api-terms.md`)

**R03-F2: Our project is on the unpaid tier, so the unpaid data-use terms apply, unless the developer is in the EEA, Switzerland or the UK (R03-F3).**
- Reasoning: the paid terms (no product improvement, Data Processing Addendum, logging only for abuse detection) cover the Gemini API "only when accessing the API through a Cloud Project associated with an active billing account". The `silvershield-ai` AI Studio project has no billing by design (the brief allows free tiers only), and AI Studio labels it Free tier. The terms make one exception by developer location (R03-F3). That location is unconfirmed, so the notes and README treat the unpaid terms as applying. Of the two, those are the less private case for the person pasting.
- Revised 2026-11-28: the first version said flatly that the paid terms "do not apply"; that depended on an unconfirmed developer location.
- Evidence: [SRC] same terms, section "Paid Services": "Your access to Gemini API is a 'Paid Service' only when accessing the API through a Cloud Project associated with an active billing account." Accessed 2026-11-28.
            [SRC] https://ai.google.dev/gemini-api/docs/pricing, section "Gemini 3.5 Flash-Lite", row "Used to improve our products": Free Tier "Yes", Paid Tier "No". Accessed 2026-11-28. (`gemini-pricing.md`)
            [EXP] AI Studio rate-limit page for project `silvershield-ai` (`gen-lang-client-0588481853`) shows "Free tier" and a "Set up billing" button, viewed 2026-11-28. (`r03-observed.txt`)

**R03-F3: Apps offered to users in the EEA, Switzerland or the UK may use only the paid tier. For developers located there, the paid data terms cover free use too. Whether that second rule applies to us is unconfirmed.**
- Reasoning: two separate rules. (1) Use restrictions: "You may use only Paid Services when making API Clients available to users in the European Economic Area, Switzerland, or the United Kingdom." Second Look on the free tier must therefore be presented as a US demo, which matches its US-only reporting contacts (FTC, IC3, AARP, 7726). (2) "If you're in the European Economic Area, Switzerland, or the United Kingdom", the paid data-use terms apply to all Services, including unpaid quota. Rule (2) depends on where the developer is, and nothing collected in U4 establishes that. The ET deadline, US hosting regions and US accounts don't prove a location. If rule (2) applied, the data-use picture would be more private, not less. Assuming the unpaid terms is the conservative disclosure, so no claim in the README depends on the answer.
- Evidence: [SRC] same terms, sections "Use Restrictions" and "Unpaid Services" (last paragraph). Accessed 2026-11-28.
            [INFERENCE, low] the developer is outside the EEA, Switzerland and the UK. Not confirmed; Andres can state it in one line.
- Revised 2026-11-28: the first version labeled US location [INFERENCE, high] from the ET deadline and US accounts. Neither establishes location.

**R03-F4: The terms also bar apps aimed at, or likely used by, people under 18, and say Gemini is for developers' professional or business use.**
- Reasoning: neither blocks this app (adult audience, developer building a product). Worth knowing if a reviewer asks whether the terms allow it.
- Evidence: [SRC] same terms, sections "Age Requirements" and "Use Restrictions". Accessed 2026-11-28.

**R03-F5: AI Studio's own request logs (developer-visible, 55-day default retention) are available only for paid-tier projects. The docs read here give no retention period for unpaid prompts kept for product improvement or abuse monitoring.**
- Reasoning: we cannot point to a Google-side log of our app's requests, and we cannot state how long Google keeps a paste. The README must not claim a retention period.
- Evidence: [SRC] https://aistudio.google.com/docs/logs-datasets, note "Storage for Gemini API logs are only available for projects on the Gemini API paid tier"; section "Configure project storage retention": 55 days default. https://aistudio.google.com/docs/logs-policy: logs are "separate from any logs held solely for abuse monitoring". Accessed 2026-11-28. (`gemini-logs-datasets.md`, `gemini-logs-policy.md`)
            [INFERENCE, med] the October 26, 2026 change that turns request storage on by default for new projects does not make logs visible on a free project, because the same page limits log storage to the paid tier.

## What the app sends today

**R03-F6: Every request sends the pasted message (up to 5,000 characters) plus the person's first name and their trusted person's name to Gemini. The names don't need to go there: the server already writes the helper's name into "who can help" itself.**
- Reasoning: names are personal information under R03-F1. The model needs the message to judge it. It doesn't need either name: `whoCanHelp()` builds the helper line on the server from `onboarding.helperName`, and the system instruction never asks the model to use a name. The model may still echo a name in its wording (an early U2 answer said "Call Maria before you reply"), so removing them can change phrasing. Dropping the two prompt lines removes the only personal data the app adds on its own. This is a gap to carry into U7, not something U4 changes.
- Evidence: [EXP] code read at commit b5702d8: `src/lib/get-guidance.ts` lines 104–105 put `Their first name:` and `Someone they trust:` in the prompt; lines 88–91 and 111 add the helper's name on the server; the system instruction and playbook prompt (lines 26–57) contain no instruction about names; `src/lib/guidance.ts` lines 25–34 cap names at 60 characters and the message at 5,000.
            [INFERENCE, high] removing the names from the prompt doesn't change any verdict, because no playbook step depends on a name. Needs a fixture run to confirm (U7/build).

**R03-F7: Suspicious messages carry personal data by nature. The texts older adults report losing money to most often pose as Amazon, Apple or bank account alerts, and the real look-alikes carry names, codes and amounts.**
- Reasoning: our own synthetic fixtures show it. `pharmacy-ready-text` has a first name, `verification-code-text` has a fictional sign-in code, `bank-fraud-alert-no-link` has a purchase amount. The FTC reports that the largest share of older adults' text-scam loss reports were texts impersonating Amazon, Apple and banks, "account security alerts about suspicious activity or unauthorized purchases". People will paste these whole.
- Evidence: [SRC] FTC, Protecting Older Consumers 2025–2026, p. 29, https://www.govinfo.gov/content/pkg/CMR-FT1-00203240/pdf/CMR-FT1-00203240.pdf. Accessed 2026-11-28. (`scams/sources/ftc-protecting-older-consumers-2025-2026.md`)
            [EXP] `fixtures/messages.json` entries named above.

**R03-F8: The app has no message database and does not intentionally log pasted messages, but fallback error logs can contain details echoed from a paste.**
- Reasoning: the fallback log line records the failure reason and the first 300 characters of the error. There is no privacy notice on the page, no redaction and no consent step. The README must describe exactly this and nothing more. Edge case: on `bad_output`, the error comes from `JSON.parse` or zod parsing Gemini's reply, and that error text can quote part of the reply, which may echo the message. Hobby keeps those logs for one hour (R04-F7).
- Evidence: [EXP] `src/lib/get-guidance.ts` lines 85 (`args.schema.parse(JSON.parse(response.text ?? ""))`) and 164–165 (comment "No message text in logs"; `String(error).slice(0, 300)`); `grep -i "privacy\|personal\|sensitive" src/app/*.tsx` returns nothing (2026-11-28).
            [EXP] `node -e 'JSON.parse("{\"whatItIs\": Your Amazon code is 482913 …")'` on Node 25.9 prints `SyntaxError: Unexpected token 'Y', ..."hatItIs": Your Amazo"... is not valid JSON`: a parse error quotes about 20 characters of the reply. Whether a zod error quotes reply text was not checked.

## Limits

**R03-F9: Gemini rate limits are per project, not per API key, are measured as requests per minute (RPM), input tokens per minute (TPM) and requests per day (RPD), and the daily count resets at midnight Pacific. Google publishes no free-tier numbers for 3.5 Flash-Lite in its docs. The live values are on the AI Studio rate-limit page, and Google says they are not guaranteed.**
- Reasoning: the official way to confirm our limits is the AI Studio page, not the docs. Any limit we cite has to say where it was read and when.
- Evidence: [SRC] https://ai.google.dev/gemini-api/docs/rate-limits, sections "How rate limits work" ("Rate limits are applied per project, not per API key. Requests per day (RPD) quotas reset at midnight Pacific time.") and "Usage tiers" ("can be viewed in Google AI Studio"; "Specified rate limits are not guaranteed"). The per-model tables on that page cover only special models (Omni Flash, Genie 4, Decision 1). Accessed 2026-11-28. (`gemini-rate-limits-full.md`; earlier excerpt `gemini-rate-limits.md`, KB-F21)

**R03-F10: Observed on 2026-11-28, our project's free-tier limits for Gemini 3.5 Flash-Lite are 15 RPM, 250K TPM and 500 RPD. In the last 28 days its peak was 20 requests in a minute (over the limit) and 170 in a day.**
- Reasoning: this confirms the "about 500 a day" figure for this account on this date. Until now it came only from a forum post. It also shows which limit we actually hit: the per-minute one. The U3 two-call arm lost 8 of 30 answers to rate limits while daily use never passed 170, so those losses were most likely per-minute bursts. That revises the reason recorded for D7 ("doubled requests against the 500-a-day free quota"). One call per message is still right, and the binding constraint is 15 a minute. A reviewer clicking quickly while a fixture run is going can exceed it.
- Evidence: [EXP] read-only view of https://aistudio.google.com/rate-limit?timeRange=last-28-days for project `silvershield-ai`, table "Rate limits by model", 2026-11-28; banner "You have reached a rate limit." (`r03-observed.txt`). The page says usage data may lag up to 15 minutes.
            [INFERENCE, high] U3 arm B failures were per-minute: peak RPD 170 < 500, peak RPM 20 > 15. The run files don't store Google's 429 body, so the exact metric isn't recorded.
- Revision note: supersedes the "forum report, not confirmed" label on the 500-a-day figure in `docs/journal/decisions.tsv` (row 2026-11-27T20:54) and `docs/journal/STORY.md` (U3). Values can change; recheck on the same page before quoting them in the README.

## Implications and options (not decisions)

For D4 and the README:
1. Disclose plainly what happens to a paste, citing R03-F1. Suggested README wording (accurate for the app as built):
   > Second Look sends the message you paste, and the first name and trusted person's name if you give them, to Google's Gemini API on its free tier. Google's terms for the free tier say Google may use what is sent to improve its products and that people at Google may read it. Google asks developers not to send sensitive or personal information. Second Look does not remove personal details before sending. It uses no message database, but error logs can retain details echoed in a malformed answer. Source: Gemini API Additional Terms of Service, "Unpaid Services" (https://ai.google.dev/gemini-api/terms).
   Drop the names clause once U7 stops sending them (R03-F6). Qualify the storage statement as the README does: no database is used, but malformed-answer error logs can retain details echoed from the paste (R03-F8, R04-F4). Fix that logging path before claiming no message text is saved.
2. Add a one-line on-screen notice near the paste box (U5 copy, voice.md). Only once it exists can the README say there is a notice.
3. Stop sending first name and helper name to Gemini (R03-F6). Small server change for U7.
4. Option, not recommended for the baseline: redact long digit runs (codes, account and card numbers) before sending. Trade-off for the interview: phone numbers in the message are evidence (a callback number in a "refund" email is the scam), and P4 allows numbers echoed from the user's own message. Blind redaction would hide the warning sign and change what the model can judge. Any redaction has to leave phone-number shapes alone or replace them with a marker that keeps their role.
5. State in the README that the free-tier demo is for US users (R03-F3).
6. A README label does not enforce the intended US-only audience. Carry the regional restriction into U7's release decision, alongside removing unnecessary names from the prompt, eliminating response snippets from logs and addressing personal data in pasted messages. Disclosure alone does not resolve Google's instruction against submitting personal information.

For D6:
- One Gemini call per message stays (D7). The shared ceiling is 15 requests a minute and 500 a day across every visitor and every test run.
- When the limit hits, users already get the safe fallback (P6). Its "try again in a few minutes" line fits a per-minute limit.
- Options for U7: a per-IP limit on `/api/guidance` (needs shared state across serverless instances; see R04 and D3); keep `check-fixtures` runs sequential and use `--only` while editing; quote the limits in the README with their date and source.

## Open questions

**R03-Q1: How long does Google keep unpaid-tier prompts and responses, for product improvement and for abuse monitoring?** Not stated in the terms, logs pages or pricing page read on 2026-11-28. Next source to read if it matters: the Google Privacy Policy linked from the terms. Until then the README says nothing about retention.

**R03-Q2: Which limit did the U3 arm-B 429s hit?** [INFERENCE, high] per-minute (R03-F10). Settles only if the server logs Google's quota metric on a 429; the logged error string (at most 300 characters) would likely show it.

**R03-Q3: Is the developer located in the EEA, Switzerland or the UK?** Decides whether rule (2) of R03-F3 puts our free use under the paid data terms. Unconfirmed; Andres can answer in one line. The README already assumes the unpaid terms, the less private case, so no current claim changes with the answer.
