# Second Look

Second Look helps an older adult decide what to do about a message that feels off. Name someone you trust or skip, paste or describe the message, then read a risk level and clear next steps.

## Run it locally

Use Node.js 24.2 or newer.

```sh
npm install
cp .env.example .env.local
npm run dev
```

Add a Google AI Studio key to `.env.local` to get Gemini answers. Without a key, the app returns its fixed safe advice.

## Environment variables

| Name | Use |
|---|---|
| `GEMINI_API_KEY` | Server-only key for the Gemini API. |

The Vercel project also holds three Supabase variables from setup. The app does not read them. They are not needed locally and are omitted from `.env.example`.

## How an answer is made

1. The page sends `{ onboarding: { helperName? }, message }` to `POST /api/guidance`. The server accepts a message of 1 to 5,000 characters and an optional trusted person's name of up to 40 letters, spaces, apostrophes or hyphens.
2. The server masks number runs in the message, then makes one `gemini-3.5-flash-lite` call. The prompt includes vetted signs and steps for all 11 types in [`docs/kb/scam-playbook.json`](docs/kb/scam-playbook.json). Gemini returns structured JSON with a risk level, type, explanation and next steps. The trusted person's name stays out of the prompt.
3. The server checks the model's text for unvetted numbers and web addresses. It drops a flagged extra step, replaces a flagged explanation with a fixed line for that risk, or returns safe fallback advice if the next step is flagged. The server adds contacts from the playbook.
4. When Gemini fails, the answer has fixed safe advice and no risk label. The same fallback appears for a network error or a request refused by Vercel. The app also returns safe advice without calling Gemini for requests from the European Economic Area, Switzerland or the United Kingdom.

The model still judges the risk and writes most of the explanation. A checked phrase or a valid JSON response does not prove that its judgment is right.

## Privacy and limits

### Data sent and stored

The browser keeps the helper name, message and answer in page memory. Reloading clears them. The application stores no message, name, answer, usage count or IP address. The only browser storage is the optional screen-color choice: `light` or `dark` under the `second-look-colors` local-storage key. Device setting removes that key.

The server sends the message to Google's Gemini API after masking. It uses the helper name to write the line that reminds the person to talk to someone they trust. The name is not sent to Gemini, logged or stored.

Number masking replaces runs of three or more digits with `[phone number]` for 10 or 11 digits, and `[number]` otherwise. Dollar amounts, comma-grouped amounts and whole web addresses stay as written. Names, email addresses and personal details written in words also remain. Masking reduces numeric identifiers; it is not redaction.

This project uses Gemini's unpaid tier. Google's terms say it uses submitted content and responses to improve its products, and human reviewers may read them. Google asks developers not to send sensitive, confidential or personal information. The terms and pages we checked give no retention period for unpaid prompts. The app has no on-screen privacy notice; this section is the disclosure. See [R03](docs/research/notes/r03-gemini-terms-and-limits.md).

The app does not use Supabase. It has no account or message-history feature, so a database adds exposure without helping the person. Supabase Free projects can pause after a week of low database activity and have no automatic backups. The provisioned project remains unused. See [R04](docs/research/notes/r04-supabase-and-vercel.md).

Vercel keeps this app's runtime logs for one hour. Failure logs include the fallback event and reason, the forced-failure reason or `null`, and a safe error summary: error name, HTTP status or schema issue paths and codes. When the output guard changes an answer, it logs field names only. Logs omit the message, helper name, model text and error message. Google's retention is separate and unspecified for this unpaid use.

### Output and location limits

The output guard looks for number and web-address shapes. It misses forms written in words, such as "eight seven seven" or "chase dot com". A missed form stays plain text; the app never turns model text into a link. The detector can also remove harmless text, such as a bare `3,000`, which can look like a code without a dollar sign. It narrows what the answer can repeat; it is not a complete filter.

This is a demo for US users, and its reporting contacts serve the US. The server blocks Gemini calls for the 30 European Economic Area countries, Switzerland and the United Kingdom. Other countries and requests without a country header go through. A test from a US connection showed Vercel replaced or dropped a client-supplied country header. We could not test a real request from a blocked country, so that geographic path is not verified end to end. See KB-F37 in [the key facts](docs/kb/key-facts.md) and the [B5 probe](docs/checks/b5/spoof-probe.txt).

### Abuse and quota limits

One Vercel Firewall rule counts every `POST /api/guidance` by IP in a fixed 10-minute window. Request 31 gets a 429 before the app runs. The rule is project configuration, not code. Hobby allows one rate-limit rule, and its counters are per region. Requests that force a fallback still count. The rule does not stop traffic spread across IP addresses, and people on the same network share a limit.

AI Studio showed these project limits on 2026-11-28 for `gemini-3.5-flash-lite`: 15 requests per minute, 250,000 tokens per minute and 500 requests per day. Google says limits can change and are not guaranteed. The daily limit is shared by all visitors and tests and resets at midnight Pacific. One IP can still send up to 4,320 requests a day in one region at the edge limit: 30 requests times six 10-minute windows per hour times 24 hours. That exceeds the shared Gemini daily limit. A caller can use the quota and leave everyone with fallback advice until it resets. See [R03](docs/research/notes/r03-gemini-terms-and-limits.md) and the [Vercel limit evidence](docs/checks/b10/summary.md).

## Checks

Run the local checks in the project directory:

```sh
npm run typecheck
npm test
npm run check-harness
```

Start the dev server in its own foreground terminal:

```sh
npm run dev
```

Keep the server running. Open a second terminal in the project directory for this focused smoke check:

```sh
npm run check-fixtures -- http://localhost:3000 --only pharmacy-ready-text,bank-login-text --label local-smoke
```

The normal fixture rows can call Gemini and need a valid `GEMINI_API_KEY` and available quota. The checker also sends five forced-fallback requests; they bypass Gemini. This selection has no injection fixture, so P5 is `INCONCLUSIVE` and the command exits 1 even when all exercised checks pass. That status is expected for this subset. Do not add a fixture or extra call to make it exit 0. On production, forced requests still count against the Vercel IP limit. A full run sends 24 requests: 19 normal rows and five forced fallbacks. Use `--only` while iterating; full production runs belong to the release checks.

P4 rejects unvetted number and web-address shapes in the guidance text, including unvetted shapes repeated from the pasted message. It also fails if a returned contact record differs from the playbook. Allowlisted playbook contacts can appear in both the message and answer without failing P4. P4 does not catch every spelling, including numbers or addresses written in words.

W checks fixture-specific phrases and banned jargon in the returned answer. It checks that described calls start with "Hang up", that answers name requested payments, and that after-loss advice comes first when the message says someone already paid or shared a code. The ambiguous new-number fixture also checks that the answer avoids unsupported claims such as "secret", "pretending" or "in trouble". W checks phrases, not whether the advice is correct.

P1 and P7 use separate browser checks. Phone-dependent checks need a real phone; see the saved evidence under [`docs/checks/b11/`](docs/checks/b11/).

## What we built beyond the baseline, and why

- A two-screen flow asks who the person trusts, with an equal **Skip this** choice. The person can have someone to talk to without sharing a name with Gemini.
- One-call lookup grounding gives Gemini the sourced advice in the playbook. The server supplies vetted contacts. This avoids a second model request and a vector database.
- Number masking, an output guard and fixed fallbacks limit what reaches Gemini and what its answer can repeat.
- A country gate aims the free-tier demo at US users, and a per-IP edge limit reduces one-IP abuse.
- A **Device setting**, **Light** and **Dark** control lets the person choose screen colors. Only that choice persists.

- No optional extra has shipped. Andres cut both U6 extras from this submission. The helper reminder already prompts a handoff; demand for a separate share note is unvalidated, and the note could forward an incorrect model verdict. Core quality comes first. Phone numbers and websites remain plain text.

## What we'd do next

- Revisit the share note only after validating demand. It would need a preview and contact checks because it could forward an incorrect model verdict. Run its browser and real-phone checks before shipping.
- Revisit tap-to-call after core checks. The phone numbers stay readable. A call link needs a real-phone check to confirm it opens the dialer without placing a call.
- Keep the lower-ranked recovery shortcut out because it needs a new advice branch and there is no evidence that people often leave a loss out of the message. Keep warning-sign keywords off the AI-unavailable answer because ordinary sentences trigger false matches. Keep **Try again** off that answer because it repeats a model request during a rate limit. These are the reasons in [`docs/research/arena/u6/extras.md`](docs/research/arena/u6/extras.md).
- Add safe website links while keeping the answer available when someone returns from the browser. Add short-lived answer history for the phone's Back button without storing pasted messages.
- Evaluate vector search if the sourced playbook grows. Keep the current one-call approach while all 11 types fit in the prompt.
- Use a paid Gemini tier before offering the app in the European Economic Area, Switzerland or the United Kingdom.
- Add Supabase only if a feature needs stored data and earns the extra failure and privacy risks.
