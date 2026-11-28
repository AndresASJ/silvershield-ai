# Vision: Second Look

The app is called **Second Look**.

Written 2026-11-27 from Andres's answers and the KB. Every design decision has to fit this page. A decision that conflicts with it stops and gets logged in `docs/journal/decisions.tsv`.

## Who it's for

An older adult who just got a message that feels off, with a helper in their corner: an adult child, a friend, a caregiver. The older adult uses the app themselves. The helper isn't a second user with an account; the app brings them in when it matters ("call Maria before you pay anything") and makes it easy to show them what happened.

## The moment we serve

Something just arrived (a text, an email, a call, a letter) and the person isn't sure. Scammers want them to panic and act fast (KB-F6). The app's whole job is to help them pause, see what it is, and know the one thing to do next.

## How it feels

- **Calm.** Slow pace, no red alarms, no countdowns, no exclamation marks in warnings.
- **Plain.** Short sentences, everyday words, one idea per line, one action per screen.
- **Reassuring.** The person did the right thing by checking. Nobody is foolish for asking, and nobody is blamed after a loss.

## How it talks

Match SilverShield's voice (KB-F2–F6):

- Every answer says **what it is**, **what to do**, and **who can help**. No jargon, no fear, no upsell.
- The risk is stated as **high, medium or low**, then one sentence on why.
- Direct verbs first: "Don't reply. Don't click the link." (KB-F3)
- Short enough to read on a phone without scrolling past the first action.
- People can paste a message or just describe it in their own words (KB-F5).

## Never

Drafted from the KB and the checks; confirmed by Andres 2026-11-27.

- Never call a likely scam safe (P3).
- Never show a phone number, link or contact that isn't in the vetted playbook or the user's own message (P4).
- Never ask for passwords, bank details, card numbers or Social Security numbers.
- Never scare, shame or lecture.
- Never require an account or a login (brief: no authentication).
- Never sell or upsell anything.
- Never leave someone with no next step, even when the AI fails (P6).

## What we're not building

- A copy of SilverShield's text, email and phone channels. This is a web app.
- Their Scam Protection Index score or community warnings, unless the arena ranks a version of them as an extra that adds something (KB-F7).
- Accounts, logins or a helper dashboard.

## Name

**Second Look.** It names what the app asks people to do before they act. Chosen by Andres 2026-11-27 from four options (Second Look, Pause, Check First, Steady). It doesn't use SilverShield's brand.

## Helper: how they're brought in
- Both. The onboarding field comes first, with an equal **Skip this** (U5, approved by Andres 2026-11-28). A **Share with Maria** button on the answer is the top-ranked extra (U6, `docs/research/arena/u6/extras.md`), built only after the required work and only if its own checks pass. It shares a short note, never the pasted message, and sends nothing without the person's own tap.
