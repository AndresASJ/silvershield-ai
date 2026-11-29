# Second Look

Second Look helps an older adult decide what to do about a message that feels off. They name someone they trust or skip that step, paste or describe the message, and get a risk level with clear next steps.

I built it as a take-home demo for SilverShield.ai. It is aimed at US users, and its reporting contacts are US agencies and helplines.

Try the demo at [silvershield-ai.vercel.app](https://silvershield-ai.vercel.app). No setup or API key is needed to try it there.

## Run it locally

Use Node.js 24.2 or newer.

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Add a Google AI Studio key to `.env.local` to get Gemini answers. Without a key, the app still runs and returns its fixed safe advice.

## Environment variables

| Name | Use |
|---|---|
| `GEMINI_API_KEY` | Server-only key for the Gemini API. |

That is the only variable the app reads. The Vercel project also has three Supabase variables left from the initial setup. The app doesn't use them, so you don't need them locally.

## How an answer is made

1. The page sends `{ onboarding: { helperName? }, message }` to `POST /api/guidance`. The server accepts a message of 1 to 5,000 characters and an optional trusted person's name of up to 40 letters, spaces, apostrophes or hyphens.
2. The server masks number runs in the message and makes one `gemini-3.5-flash-lite` request. The prompt carries the vetted warning signs and steps for all 11 scam types in [`docs/kb/scam-playbook.json`](docs/kb/scam-playbook.json), a curated file with a source for each entry. Gemini picks a type and returns JSON with a risk level, a short explanation and next steps written from that type's advice. The trusted person's name is not sent.
3. The server checks Gemini's text for phone numbers and web addresses that aren't in the playbook. It drops a flagged extra step and replaces a flagged explanation with a fixed line for that risk. If the main next step is flagged, the whole answer becomes the fixed safe advice. The server then adds the vetted contacts for the chosen type from the playbook, and writes the reminder to talk to the trusted person.
4. If Gemini fails or times out, the answer is fixed safe advice with no risk label. Requests from the European Economic Area, Switzerland or the United Kingdom get fixed safe advice without a Gemini request, because Google's terms don't allow the unpaid tier for users there.

Gemini still judges the risk and writes most of the explanation. A valid response is not proof that its judgment is right.

## Data and privacy

- The masked message goes to Google's Gemini API on the unpaid tier. Google's terms say it can use unpaid-tier prompts and responses to improve its products, and human reviewers may read them. See [R03](docs/research/notes/r03-gemini-terms-and-limits.md).
- Masking replaces runs of three or more digits with `[phone number]` or `[number]`. Dollar amounts, web addresses, names, email addresses and details written in words are sent as written, so masking does not remove all personal information.
- The app doesn't save messages, names or answers. They stay in the page until it reloads, and the server logs leave them out. The only thing saved is the screen-color choice, in the browser's local storage.

## Why there is no database

I chose not to store anything on the server. No feature in this demo needs it: there are no accounts and no message history, so a database would only hold people's messages without helping them. I set up a Supabase project at the start and left it unused. I'd add a database only when a feature needs saved data.

## Checks

Run these in the project directory:

```sh
npm run typecheck
npm test
npm run check-harness
```

`npm test` runs the unit tests with no network. `check-harness` runs the fixture checker against a local stub server.

To check real answers, start `npm run dev` in one terminal and run this in a second one:

```sh
npm run check-fixtures -- http://localhost:3000 --only pharmacy-ready-text,bank-login-text --label local-smoke
```

This sends two sample messages from [`fixtures/messages.json`](fixtures/messages.json) to Gemini, plus five requests that force the fallback without a Gemini call. It needs a valid `GEMINI_API_KEY` and free-tier quota. This two-message selection exits with status 1 because it skips the prompt-injection samples, so read the result table for the rows you ran. Without `--only`, the checker sends all 19 samples.

The checker looks for unvetted phone numbers and web addresses, and for expected phrases in each answer. It can't catch numbers or addresses written in words, and a phrase match doesn't prove the advice is right.

## What I built beyond the baseline, and why

- **A trusted-person step.** The first screen asks who the person would talk to, with an equal **Skip this**. Scammers push people to act alone and fast, so every answer includes a reminder to check with that person first. The name isn't sent to Gemini.
- **Answers grounded in vetted advice.** I built a playbook of 11 scam types from FTC, FBI, DOJ and AARP guidance, with a source for each step. Gemini picks the type and words the advice in one request, and the server supplies the phone numbers and websites. I also tested a version with two Gemini requests per message. It doubled the requests counted against the free daily quota and lost 8 of 30 answers to rate limits, so I kept one request.
- **Guards on what goes in and comes out.** Number masking cuts what reaches Gemini. The output check stops Gemini from putting a made-up phone number or website in front of someone who might call it. Every failure returns fixed safe steps instead of an error page.
- **A per-IP limit.** A Vercel Firewall rule allows 30 guidance requests per IP address in 10 minutes. It slows one visitor from using up the shared free Gemini quota.
- **Screen colors.** A **Device setting**, **Light** and **Dark** control lets the person pick what is easiest to read.

## What I'd do next

- Keep the last answer available when someone taps Back or returns from another app, without saving the pasted message.
- Make the vetted phone numbers and websites tappable.
- Watch a few older adults use it on their own phones and fix where they get stuck.
- Catch phone numbers and web addresses written in words in the output check.
- Move the playbook to search-based retrieval if it grows past what fits in one prompt. All 11 types fit today.
