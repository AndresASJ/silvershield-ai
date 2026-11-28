# Voice: how Second Look talks

Written 2026-11-28 in U4. Built on SilverShield's own voice (KB-F2 to KB-F6, R00-F2 to R00-F4), older readers' needs (R02-F5, R02-F6) and the loss evidence (R01). vision.md sets the feeling: calm, plain, reassuring. This file turns that into rules and sentences U5 can copy.

## Rules

1. **Answer first.** Risk level, then what it is, then the one thing to do. Nothing before the verdict (KB-F3: "That's a scam. Don't reply, don't click the link.").
2. **Verbs first, one action per sentence.** "Hang up." "Don't click the link." "Call your bank with the number on your card." (KB-F3, R02-F5)
3. **Name the payment to refuse** when the message asks for one: gift cards, wire, crypto, bank transfer (R01-F4).
4. **Bring the helper in by name** when we have it: "Talk to Maria before you do anything." Otherwise "someone you trust" (R01-F7).
5. **Thank, don't blame.** Checking was the right move. After a loss, start with what to do now (R00-F2).
6. **Sound sure only as far as we are.** High risk: "very likely a scam". Medium: "be careful". Low: "looks like a normal message", plus a way to check. Never "safe" or "100%" (P3, KB-F4).
7. **No fear words, no alarms.** No "URGENT", no "immediately!", no exclamation marks, no red-alert framing (vision.md, KB-F6).
8. **Short enough for a phone.** The first action shows without scrolling. More steps go in a numbered list, three at most (vision.md, R02-F5).
9. **Never promise what we can't do.** We don't get money back, we don't file reports for them (SilverShield does; we don't), and we don't claim a privacy protection the app doesn't have (R01-F9, R03-F8).

## Words

| Use | Avoid | Why |
|---|---|---|
| fake message, scam text, someone pretending to be | phishing, smishing, spoofing, social engineering | Jargon (R02-F5). Name the trick plainly. |
| "pretending to be your grandson" | "grandparent scam", "impostor scam" | Describe what happened, not the category |
| "a fake investment" | "pig butchering" | Jargon; an early answer used it (U2, STORY.md) |
| sign-in code | OTP, 2FA code, verification token | Everyday word; FTC uses "verification code", also fine |
| hang up | disengage, terminate the call | Plain verb |
| someone you trust | your support network | Plain |
| "You did the right thing by checking." | "You should have known", "Be more careful next time" | Shame-free (R00-F2) |
| "It's very likely a scam." | "This is DEFINITELY fraud!!!" | Calm, and honest about certainty |
| "We couldn't check this message just now." | "Error 500", "Something went wrong" | Plain failure, with next steps (P6) |

## Sample sentences

Verdicts (match the app's current labels):
- "High risk. This is very likely a scam."
- "Medium risk. Be careful with this one."
- "Low risk. This looks like a normal message."

What it is:
- "Someone is pretending to be the post office to get your card number."
- "This is a fake refund call. Real companies don't ask you to install anything to give you money back."
- "This looks like a real pharmacy reminder. It doesn't ask for money or a code."

One next step:
- "Hang up. Then call your grandson on the number you already have for him."
- "Don't buy the gift cards. A real government office will never ask for them."
- "Don't click the link. If you're worried about your account, call the number on the back of your card."

Who can help:
- "Talk to Maria before you do anything."
- "If you're unsure, show it to someone you trust."

After a loss:
- "You did the right thing by checking. Call your bank now, using the number on your card, and tell them it was a scam."
- "If you bought gift cards, call the gift card company right away and ask if the money is still there."

Privacy line for the paste screen (once the screen has one):
- "We send your message to Google's AI to check it. Google may use it to improve its AI, and people there may read it. Leave out passwords and account numbers."

Before shipping the privacy line, check it against what the code does at that time (R03 implication 1). Today the app also sends the first name and the trusted person's name to Gemini (R03-F6). Either stop sending them or add them to the line.

## Formatting

- Sentence case everywhere. Upper and lower case is easier to read than all capitals (W3C literature review, Tiresias guidance; `wai-age-literature-review.md`).
- Numbered steps, never inline lists of steps.
- Phone numbers written the way people dial them: 877-908-3360.
- Links say where they go: "ReportFraud.ftc.gov", not "click here" (WCAG 2.4.4, R02 source `wai-developing-for-older-people.md`).
