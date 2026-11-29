# R00: Who SilverShield serves and how they talk

Unit U4, 2026-11-28. Drawn from the SilverShield pages saved in U0 (`docs/kb/silvershield/sources/`, accessed 2026-11-27); nothing re-fetched. Feeds D1 (onboarding), D2 (guidance voice) and `docs/kb/voice.md`.

U0's claims KB-F1 to KB-F8 already cover the product, the answer format and the high/medium/low scale. This note adds what those claims don't say about the audience and tone, and points to the KB claims it builds on.

**R00-F1: SilverShield serves older adults and "the families and organizations who check alongside them", and reaches older adults mostly through aging offices, state agencies and community groups.**
- Reasoning: the helper isn't an add-on. SilverShield names families as part of who it serves, and its main route to users is an organization that already helps them. That backs vision.md's helper in the corner and the trusted-person field in onboarding (D1). Asking "how did you hear about us" would fit SilverShield's channel model, but it doesn't change the guidance, so it fails the brief's "keep it simple" test for D1.
- Evidence: [SRC] https://www.silvershield.ai/ FAQ "Who is this for?": "Anyone who wants a calm, clear second opinion on suspicious messages — and the families and organizations who check alongside them." (`home.md`, line 113). https://www.silvershield.ai/partners: "SilverShield reaches older adults through state agencies, county offices for the aging, and the community organizations that serve them." (`partners.md`, line 17). Accessed 2026-11-27.
            [INFERENCE, med] a referral-source field would change no answer; leave it out of D1.

**R00-F2: "Shame-free" is a promise SilverShield makes in writing, and its partners describe shame as part of what a scam costs.**
- Reasoning: the after-loss copy is where blame slips in ("you should have…"). SilverShield's pricing, bank and community pages promise "shame-free help", and its partner Lifespan says victims carry shame and grief and that only about a quarter report. The app should thank people for checking, and after a loss lead with what to do now, never with what they did wrong.
- Evidence: [SRC] https://www.silvershield.ai/pricing: "24/7, shame-free help the moment something feels off" (`pricing.md`, line 40); for-banks and for-communities pages, heading "Shame-free help, 24/7." (`for-banks.md`, `for-communities.md`, line 65). https://www.silvershield.ai/resources/what-a-scam-really-costs: "Many victims carry shame, grief over a relationship that was never real, and stress that lasts long after the money is gone"; "Only 25% report," (Dan Lyon, Lifespan). (`article-what-a-scam-really-costs.md`, lines 48, 52). Accessed 2026-11-27.

**R00-F3: The voice is calm and plain, and states the answer first: what it is, what to do, what was done, with no jargon, fear or upsell.**
- Reasoning: restates KB-F2, KB-F3 and KB-F6 as the voice rules for `docs/kb/voice.md`. The sample answer opens with the verdict ("That's a scam."), gives two direct "don't" verbs, closes the loop and thanks the person.
- Evidence: [SRC] KB-F2, KB-F3, KB-F6 (`home.md`, `article-scammers-want-you-to-panic.md`).

**R00-F4: SilverShield tells partner credit unions to promise members, in plain words, what they will never ask for: "We will never ask you to buy gift cards or move money to fix a refund."**
- Reasoning: a short, concrete "we will never" line builds trust and teaches the scam pattern at the same time. Second Look can say what it never asks for (passwords, bank or card numbers, Social Security numbers: vision.md "Never"). That's a candidate line for the paste screen in U5.
- Evidence: [SRC] https://www.silvershield.ai/resources/fake-account-renewal-email-scam, advice to credit unions: "Add a line in your own voice: 'We will never ask you to buy gift cards or move money to fix a refund.'" (`article-fake-account-renewal-email.md`, line 54). Accessed 2026-11-27.

**R00-F5: Describing a message works as well as pasting it, and SilverShield follows up with questions.**
- Reasoning: restates KB-F5. Combined with R01-F3 (calls cost older adults the most per person), the input must invite a description. Follow-up questions are a U6 candidate, not baseline: they need a second request, and R03-F10 shows the shared limit is 15 requests a minute.
- Evidence: [SRC] KB-F5 (`article-scammers-want-you-to-panic.md`). [EXP] R03-F10.

## Open question

**R00-Q1: Does SilverShield have an internal style guide or reading-level target?** None is public on the saved pages. If SilverShield shares one, it overrides `voice.md` where they conflict.

## Decisions informed

- D1: trusted-person field supported (R00-F1); no referral-source field (R00-F1 inference).
- D2: answer-first, shame-free, "we never ask for" line (R00-F2 to R00-F4); describe-it input (R00-F5).
