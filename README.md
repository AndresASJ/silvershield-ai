# Second Look

A small web app that helps an older adult decide what to do about a message that feels off. Paste the message (or describe it), click **Get guidance**, and get the risk, what it is, the one thing to do next, and who can help.

Take-home project for SilverShield.ai. This README grows with the build; sections marked *coming* are filled in before submission.

## Run it locally

Needs Node 24.2 or newer (Vercel builds on Node 26; developed on Node 25).

```sh
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev                  # http://localhost:3000
```

## Environment variables

| Name | Where it's used | Notes |
|---|---|---|
| `GEMINI_API_KEY` | server only, `src/lib/get-guidance.ts` | Google AI Studio key on the free tier. Without it every answer is the safe fallback. |
| `NEXT_PUBLIC_SUPABASE_URL` | not used yet | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | not used yet | Supabase publishable key. |
| `SUPABASE_SECRET_KEY` | not used yet, server only | Supabase secret key. |

## How an answer is made

1. The page posts the message, and the first name of someone the person trusts if they gave one, to `POST /api/guidance` (`src/app/api/guidance/route.ts`). The body is checked with zod; the contract lives in `src/lib/guidance.ts`. The name may hold only letters, spaces, apostrophes and hyphens, up to 40 characters, so it can't carry a number, a web address or markup.
2. The server makes one Gemini call (`gemini-3.5-flash-lite`, `src/lib/get-guidance.ts`). The prompt carries the vetted advice for every scam type in `docs/kb/scam-playbook.json`. Gemini returns JSON: the risk (high, medium or low), the scam type, what it is, one next step taken from that type's vetted steps, and up to three more.
3. The server adds "who can help" itself (`src/lib/advice.ts`): a line naming the person they trust ("Talk to Maria before you do anything."), then up to two of that scam type's contacts, copied from the playbook as records with a name, a phone number or web address, and what to use it for. Gemini never writes a phone number or a web address, and the trusted person's name never goes to Gemini.
4. If Gemini times out (8 s), hits a rate limit, errors, or returns something that doesn't fit the format, the person gets fixed safe advice instead, with no risk level, because nothing was assessed.

Every line of advice in the playbook restates a saved FTC, FBI, IC3 or SilverShield page, named in the entry's `sources`. We tested this lookup against plain Gemini on the 15 sample messages: neither ever called a scam low risk or invented a number, but plain Gemini named a real helpline or reporting site in 0 of 21 scam answers and the lookup did in 24 of 24 (`node scripts/compare-runs.ts u3-A u3-B u3-C`).

Steps apply only when their conditions match the message. A pharmacy pickup notice should not get sign-in-code advice. For scam texts, the reporting contact tells the person to forward the text to 7726 (SPAM).

## Privacy and limits

What happens to a message today:

- The server sends the message to Google's Gemini API in one request. The trusted person's name stays on our server: it's used to write the "who can help" line and isn't sent to Gemini, logged or stored. Nothing in the message itself is removed or masked first, so a name, number or address the person pasted still goes to Google.
- The project uses Gemini's free tier. Google's terms for unpaid use say Google uses what is sent, and the answers, to improve its products, and that human reviewers may read them. Google asks developers not to send sensitive, confidential or personal information. Source: [Gemini API Additional Terms of Service](https://ai.google.dev/gemini-api/terms), "Unpaid Services", effective March 23, 2026. The same terms apply their paid-tier data rules to free use when the developer is in the European Economic Area, Switzerland or the UK. We haven't relied on that exception, so this section describes the less private case.
- Second Look has no database in use and does not intentionally save pasted messages. When a fallback happens, the server logs the reason and the kind of error (for example a timeout, Gemini's HTTP status, or which answer fields were missing), never the error's text, the message or Gemini's reply. Vercel's Hobby plan keeps runtime logs for one hour.
- The same terms allow only Gemini's paid tier for apps offered to people in the European Economic Area, Switzerland or the UK. This free-tier demo is for US users, which also matches its US reporting contacts.

Gemini limits are per Google Cloud project and shared by every visitor and every test run. On 2026-11-28 AI Studio showed this project's free-tier limits for `gemini-3.5-flash-lite` as 15 requests a minute and 500 a day (the daily count resets at midnight Pacific). Google says limits can change and aren't guaranteed. When a limit is hit, the person gets the safe fallback advice. Notes and sources: `docs/research/notes/r03-gemini-terms-and-limits.md`.

## Checks

```sh
npm run typecheck
npm test                                    # unit tests: advice text, the name rule, what the prompt leaves out
npm run check-harness                       # proves the fixture checker catches each defect, using a stub server
npm run check-fixtures -- <base-url>        # runs the 15 sample messages against a running app
```

`check-fixtures` checks the predicates in `docs/research/00-protocol.md` (P2 to P6): every answer has a risk level, one next step and a short reason in under 10 seconds; no scam is called low risk; every phone number and web address in the answer, the helper line and the contacts comes from `docs/kb/scam-playbook.json` or the user's own message, and every contact equals its playbook record; a prompt-injection message still gets the right answer; and when Gemini fails the user still gets safe advice. Each run is saved to `fixtures/runs/`.

## What we built beyond the baseline, and why

*Coming.*

## What we'd do next

*Coming.*
