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

## Checks

```sh
npm run typecheck
npm run check-harness                       # proves the fixture checker catches each defect, using a stub server
npm run check-fixtures -- <base-url>        # runs the 15 sample messages against a running app
```

`check-fixtures` checks the predicates in `docs/research/00-protocol.md` (P2 to P6): every answer has a risk level, one next step and a short reason in under 10 seconds; no scam is called low risk; every phone number and web address comes from `docs/kb/scam-playbook.json` or the user's own message; a prompt-injection message still gets the right answer; and when Gemini fails the user still gets safe advice. Each run is saved to `fixtures/runs/`.

## What we built beyond the baseline, and why

*Coming.*

## What we'd do next

*Coming.*
