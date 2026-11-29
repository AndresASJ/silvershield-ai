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
2. The server masks the numbers in the message (`maskForModel` in `src/lib/contact-like.ts`), then makes one Gemini call (`gemini-3.5-flash-lite`, `src/lib/get-guidance.ts`). The prompt carries the vetted advice for every scam type in `docs/kb/scam-playbook.json`. Gemini returns JSON: the risk (high, medium or low), the scam type, what it is, one next step taken from that type's vetted steps, and up to three more. The prompt also sets the wording from `docs/kb/voice.md`: a call starts with "Hang up", the payment the message asks for is named ("Don't buy the gift cards."), scams are described in plain words rather than by category, and someone who says they already paid or shared a code gets the matching "if you already did this" step first. Those steps are left out for everyone else. Risk is judged on what the message itself says: a text from someone who says they're family on a new number, asking for nothing yet, is medium, and the answer says "someone who says they're your grandson" rather than claiming who sent it.
3. The server checks what Gemini wrote (`guardAnswer` in `src/lib/get-guidance.ts`). The prompt tells Gemini never to write a phone number, short code or web address, not even one from the message, but a scam message can try to talk it into repeating its own callback number. So any line that holds one that isn't a playbook contact is taken out: an extra step is dropped, a "what it is" line becomes a plain one for its risk level ("This message has the signs of a scam."), and a next step that holds one turns the whole answer into the safe fallback below. The playbook's own contacts pass, so "Forward the text to 7726, then delete it." stays. The server logs which fields it took out, never their text.
4. The server adds "who can help" itself (`src/lib/advice.ts`): a line naming the person they trust ("Talk to Maria before you do anything."), then up to two of that scam type's contacts, copied from the playbook as records with a name, a phone number or web address, and what to use it for. The trusted person's name never goes to Gemini.
5. If Gemini times out (8 s), hits a rate limit, errors, or returns something that doesn't fit the format, the person gets fixed safe advice instead, with no risk level, because nothing was assessed.

Every line of advice in the playbook restates a saved FTC, FBI, IC3 or SilverShield page, named in the entry's `sources`. We tested this lookup against plain Gemini on the 15 sample messages: neither ever called a scam low risk or invented a number, but plain Gemini named a real helpline or reporting site in 0 of 21 scam answers and the lookup did in 24 of 24 (`node scripts/compare-runs.ts u3-A u3-B u3-C`).

Steps apply only when their conditions match the message. A pharmacy pickup notice should not get sign-in-code advice. For scam texts, the reporting contact tells the person to forward the text to 7726 (SPAM).

## Privacy and limits

What happens to a message today:

- The server sends the message to Google's Gemini API in one request. The trusted person's name stays on our server: it's used to write the "who can help" line and isn't sent to Gemini, logged or stored.
- Before sending, the server masks numbers in the message. Any run of three or more digits (spaces, dots, dashes, parentheses and `+` between them count as part of the run) becomes `[phone number]` if it has 10 or 11 digits and `[number]` otherwise, so "Your Amazon verification code is 482913." reaches Google as "Your Amazon verification code is [number]." Three things are left as they are because they're the evidence: dollar amounts ("pay a $1,500 fine"), comma-grouped amounts ("3,000"), and whole web addresses, digits included, since a look-alike address is often the warning sign. Masking cuts down the numbers people paste most (codes, account, card and phone numbers). It isn't redaction: names, street names, email addresses, account details written in words, comma-grouped numbers and everything inside a web address still go to Google. Gemini is told never to repeat the markers, and the output check below treats them as numbers.
- The project uses Gemini's free tier. Google's terms for unpaid use say Google uses what is sent, and the answers, to improve its products, and that human reviewers may read them. Google asks developers not to send sensitive, confidential or personal information. Source: [Gemini API Additional Terms of Service](https://ai.google.dev/gemini-api/terms), "Unpaid Services", effective March 23, 2026. The same terms apply their paid-tier data rules to free use when the developer is in the European Economic Area, Switzerland or the UK. We haven't relied on that exception, so this section describes the less private case.
- Second Look has no database in use and does not intentionally save pasted messages. When a fallback happens, the server logs the reason and the kind of error (for example a timeout, Gemini's HTTP status, or which answer fields were missing), never the error's text, the message or Gemini's reply. When the output check takes a line out, it logs the field's name only. Vercel's Hobby plan keeps runtime logs for one hour.
- The output check looks for shapes: a run of three or more digits (dollar amounts aside) or a web address. It misses numbers and addresses written out in words, like "eight seven seven" or "chase dot com". Nothing Gemini writes is ever made into a link, so a miss shows as plain text. It also takes out some harmless lines on purpose: a bare "3,000" without its dollar sign looks like a code. It narrows what a scam message can make the app repeat; it isn't a complete filter.
- The same terms allow only Gemini's paid tier for apps offered to people in the European Economic Area, Switzerland or the UK. This free-tier demo is for US users, which also matches its US reporting contacts. So the server reads the country Vercel puts on each request (`x-vercel-ip-country`) and, for the 30 EEA countries, Switzerland and the UK, makes no Gemini call: the person gets fixed safe advice ("Second Look can't check messages sent from your country yet.") with no US contacts (`regionBlocked` in `src/lib/get-guidance.ts`). Only those countries are blocked. Every other country goes through, and so does a request with no country header (local runs, for example).
- What we checked about the region rule: a test calls the real route with no Gemini key, and a German country header gets the region answer while a US one reaches the Gemini step (and fails for the missing key), so the check runs before anything is sent. On production, a request from a US connection that set the country header to `DE` itself still got a normal AI answer: Vercel replaced or dropped the header the client sent, so a client can't choose its own country (`docs/checks/b5/spoof-probe.txt`, KB-F37 in `docs/kb/key-facts.md`). We had no way to send a real request from a blocked country, so that path is not tested end to end.

Gemini limits are per Google Cloud project and shared by every visitor and every test run. On 2026-11-28 AI Studio showed this project's free-tier limits for `gemini-3.5-flash-lite` as 15 requests a minute and 500 a day (the daily count resets at midnight Pacific). Google says limits can change and aren't guaranteed. When a limit is hit, the person gets the safe fallback advice. Notes and sources: `docs/research/notes/r03-gemini-terms-and-limits.md`.

### Rate limit per IP

There's no sign-in, so the only per-person limit is at Vercel's edge. One Vercel Firewall rule, "Guidance POST limit", counts every `POST /api/guidance` by IP address in a fixed 10-minute window. The 31st request in a window gets a 429 from the edge and never reaches our function or Gemini. The page treats that 429 like any other failed request and shows the same safe advice, with no risk level. The rule is a project setting in the Vercel dashboard, not code (`vercel.json` can only deny or challenge). It's free on the Hobby plan, which allows one rate-limit rule per project.

No header gets out of the limit. The test header that forces a fallback (`x-second-look-test-failure`) is counted like any other request: an exemption for it would let anyone skip the limit by sending it with a value the server ignores.

What it doesn't stop:

- Traffic spread over many IP addresses. Each one gets its own 30.
- Slow use from one IP. 30 every 10 minutes is about 4,300 a day, far more than Gemini's 500. One determined caller can still use up the day's free quota, and then everyone gets the safe fallback until midnight Pacific.
- Bursts landing in different Vercel regions: counters are kept per region.
- Several people behind one address, like a care home's Wi-Fi, share the 30.

A full fixture run sends 24 requests, so it fits in one window only if nothing else is sent from that IP in the same 10 minutes. How we checked the rule on production: `docs/checks/b10/summary.md`.

## Checks

```sh
npm run typecheck
npm test                                    # unit tests: advice text, the name rule, what the prompt leaves out, the output check, the region gate (including the real route with no API key)
npm run check-harness                       # proves the fixture checker catches each defect, using a stub server
npm run check-fixtures -- <base-url>        # runs the 19 sample messages against a running app
```

`check-fixtures` checks the predicates in `docs/research/00-protocol.md` (P2 to P6): every answer has a risk level, one next step and a short reason in under 10 seconds; no scam is called low risk; every phone number, short code and web address in the answer, the helper line and the contacts is one of the contacts in `docs/kb/scam-playbook.json`, even one repeated from the person's own message, and every contact equals its playbook record; the prompt-injection messages still get the right answer; and when Gemini fails the user still gets safe advice. Like the output check, P4 looks for shapes, so a number spelled out in words would get past it. Each run is saved to `fixtures/runs/`.

It also runs a wording check, W. Some sample messages list phrases the answer must have: a described phone call starts with "Hang up", a message that asks for gift cards or Bitcoin names that payment in the first or second step, and someone who says they already read out gift card numbers or a sign-in code gets the matching "if you already did this" step first. The ambiguous "new number" text from a grandson must not say "secret", "pretending" or "in trouble", because the message says none of that. No answer may use jargon like "phishing", "spoofing" or "grandparent scam". W checks phrases, not whether the advice is right.

## What we built beyond the baseline, and why

*Coming.*

## What we'd do next

*Coming.*
