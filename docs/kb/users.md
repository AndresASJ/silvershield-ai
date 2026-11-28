# Users: who checks a message with Second Look

Written 2026-11-28 in U4 from the notes in `docs/research/notes/` (R00–R02). Every point cites a claim; read the claim before relying on a number. vision.md says who the app is for. This file says what that person needs from the screen.

## Who they are

- **An older adult, often 70 or 80+, with a helper nearby.** SilverShield serves older adults "and the families and organizations who check alongside them" (R00-F1). Sometimes the helper is the one pasting: third-party reports to the FTC show higher median losses (R01-Q1).
- **Usually before a loss.** Older adults lose money at a lower rate than younger adults and file many more reports where they lost nothing (R01-F6). They're checking, which is the right instinct; the app should say so (R00-F2).
- **When they do lose, they lose more.** Median reported loss for people 80+ was $2,000 in 2025, and the IC3 average for 60+ was $38,500 (R01-F6, KB-F9).
- **Mostly on phones, not all smartphones.** 79% of people 65+ own a smartphone; 14% have only a basic cellphone (R02-F7).

## How scams reach them

| Channel | What the evidence says | What it means on screen |
|---|---|---|
| Phone call | Highest median loss ($3,000); the main channel for people 80+ (R01-F3) | Invite a description: "You can type what the caller said." Lead with "Hang up" for calls (R01-F7) |
| Text | Most no-loss reports; fake Amazon, Apple and bank alerts lead text losses, up 61% in 2025 (R01-F5, R01-F6) | Paste works; the answer must tell a real alert from a fake one by "check with the number on your card" |
| Social media | Largest total losses, mostly investment and romance (R01-F1) | Long stories get described, not pasted; investment and romance types exist in the playbook |
| Email and letters | Renewal and refund emails, sweepstakes letters (fixtures) | Paste or describe |

## What scammers do to them

- Rush them and tell them to keep it secret, including "don't talk to your family" and coaching on what to tell the bank (R01-F7).
- Ask for payment that's hard to get back: bank transfer and crypto by total dollars, gift cards most often (R01-F4).
- Keep them on the phone; the longer the call, the more likely the loss (R01-F7, FBI).

What helps: slowing down, hanging up, calling a number they already trust, and talking to someone they trust (R01-F7, R01-F8). Second Look's job is to make those four things feel obvious.

## What they need from the screen

Reading and seeing (R02-F1, F2, F4):
- Large text by default (P7: 18 px body) that still works at 200% zoom.
- Strong contrast, at least WCAG AA, on an off-white background.
- Short sentences, everyday words, no scam jargon (R02-F5).

Doing (R02-F3, F6):
- Big targets: 44 by 44 pixels for the main button, never under 24 by 24.
- One action per screen. Nothing moves, blinks, counts down or opens a new tab on its own.
- The answer appears only when they press "Get guidance".

Trusting (R02-F8, R03):
- Every question in onboarding says why it's asked.
- Where the message goes: Google's free tier may use it to improve products, and people at Google may read it (R03-F1). Never claim a protection the app doesn't have (R03-F8). Decided 2026-11-28 by Andres: for this interview project the README discloses this, not the paste screen.
- No CAPTCHA (R02-F9). No account, no login (vision.md).

After a loss (R00-F2, R01-F9):
- No blame and no "you should have". Thank them for checking, then give one fast call to make (bank, card or gift card company).
- Don't promise the money back.

## What onboarding could ask (evidence for D1; U5 decides)

| Field | Evidence for | Evidence against |
|---|---|---|
| Trusted person's name | Counters "don't tell anyone" with a named person (R01-F7); SilverShield serves families (R00-F1) | Personal data; don't send it to Gemini (R03-F6) |
| First name | Warmth; the app can greet them | Changes no answer; personal data sent to Gemini today (R03-F6) |
| How it reached them (call, text, email, letter) | Calls cost most and need "hang up" first (R01-F3) | Gemini can usually tell from the message; one more step |
| Referral source, age, location, bank | None of them change the answer (R00-F1 inference) | Unjustified personal questions put people off (R02-F8) |
