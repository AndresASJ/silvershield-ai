# R01: Which scams cost older adults most, and what advice prevents a loss

Unit U4, 2026-11-28. Feeds the playbook file (`docs/kb/scam-playbook.json`), D1 (onboarding), D2 (guidance) and the fixture mix.

Builds on U0's claims KB-F9 to KB-F19 in `docs/kb/key-facts.md` without repeating them. New source this unit: the FTC's report to Congress, Protecting Older Consumers 2025–2026 (October 19, 2026), saved as `scams/sources/ftc-protecting-older-consumers-2025-2026.md` (PDF text; page numbers below are the report's printed numbers), plus its press release `ftc-older-consumers-2026-press-release.md`.

## Where the money goes

**R01-F1: The FBI and FTC agree on the costliest scams for people 60+: investment scams first, then impersonation (government, business and tech support).**
- Reasoning: IC3 ranks investment ($3.52B), tech/customer support ($1.04B), confidence/romance and government impersonation highest for 60+ (KB-F10). The FTC's 2025 Sentinel data names investment, government impersonation and business impersonation as the top three by total reported losses for 60+, with investment losses up 42% to over $1 billion. The playbook's eleven types already cover every one of these (`investment`, `government_impostor`, `tech_support`, `refund_renewal`, `phishing`, `romance`).
- Evidence: [SRC] FTC, Protecting Older Consumers 2025–2026, "Key findings from the 2025 Sentinel data", p. 20, https://www.govinfo.gov/content/pkg/CMR-FT1-00203240/pdf/CMR-FT1-00203240.pdf; the 42% figure is from the press release, https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-issues-annual-report-congress-agencys-actions-protect-older-adults. Accessed 2026-11-28.
            [SRC] KB-F10 (IC3 2025 Annual Report, pp. 45–46).

**R01-F2: Compared with younger adults, people 60+ are much more likely to report losing money to tech support scams (324% more likely), prize and lottery scams (112%), romance scams (48%), government impersonation (15%) and friend-or-family impersonation (15%).**
- Reasoning: these five are where older adults are overrepresented, so they're the types the app most needs to get right and the fixtures should keep covering. Each has a fixture today (`tech-support-popup-described`, `sweepstakes-bureau-letter`, `romance-oil-rig-described`, `ssa-suspended-text` and `jury-duty-warrant-call`, `grandparent-call-described`).
- Evidence: [SRC] FTC report, section d, pp. 24–25. Accessed 2026-11-28.
            [EXP] `fixtures/messages.json` ids listed above.

**R01-F3: Phone-call scams cost the most per person: a $3,000 median loss for older adults against $599 for scams that start on social media. People 80+ lose the most to scams that start with a call.**
- Reasoning: the costliest channel for the oldest users is a call. There's nothing to paste after a call, so "describe what happened" (KB-F5) is a core input, not an extra. The paste box label and the onboarding have to say that describing a call works. Two fixtures are described calls (`grandparent-call-described`, `jury-duty-warrant-call` as a voicemail).
- Evidence: [SRC] FTC report, section e, pp. 27–28 ("Reported median individual losses, however, remained far higher for phone fraud at $3,000 … compared to $599 for fraud originating on social media"; "people 80 and over … reported much-higher losses and filed far more loss reports on scams that started with a phone call"). Accessed 2026-11-28.

**R01-F4: Bank transfers and cryptocurrency carry the largest total losses for older adults. Gift cards are the most common way they pay in tech support, romance, family-impersonation and prize scams.**
- Reasoning: the payment request is the most reliable warning sign the app can name, and it's what a person can still refuse. Every scam answer's next step should name the payment to refuse when the message asks for one ("Don't buy gift cards for this"). This is also the core of the no-AI fallback check that is still only a U6 candidate.
- Evidence: [SRC] FTC report, section f, p. 29. Accessed 2026-11-28.
            [SRC] https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams: "Only scammers will tell you to buy a gift card … and give them the numbers off the back of the card." Accessed 2026-11-27. (`ftc-gift-card-scams.md`)

**R01-F5: Older adults' scam texts most often impersonate Amazon, Apple or a bank as an account security alert, and their reported text-scam losses rose 61% in 2025.**
- Reasoning: the most common paste will be a fake security alert. It's also the case where a real alert exists (our `bank-fraud-alert-no-link` fixture), so the advice has to be "check it with the number on your card", not "it's always fake".
- Evidence: [SRC] FTC report, pp. 28–29 ("The largest share of text-scam loss reports by older adults were about texts impersonating well-known businesses (31%), particularly Amazon, Apple, and banks"; "aggregate reported losses by older adults up 61% compared to 2024"). Accessed 2026-11-28.

## Before the loss, not after

**R01-F6: Older adults report losing money at a 14% lower rate than younger adults and file far more reports where they lost nothing. Their no-loss reports are mostly about texts (32%) and calls (29%).**
- Reasoning: many people who check a message haven't lost anything yet. The app's main moment is before a loss, which is the moment vision.md describes. The after-loss path still matters: when older adults do lose money, the median loss is higher than for younger adults ($2,000 for 80+).
- Evidence: [SRC] FTC report, section c and footnote 79, p. 24; key findings and section b, pp. 20–21. Accessed 2026-11-28.

**R01-F7: Scammers tell older adults not to talk to friends or family, and keep them on the phone. The FTC and FBI both say that talking to someone you trust, or simply hanging up, breaks the scam.**
- Reasoning: this is the strongest sourced case for the trusted-person field in onboarding (D1). Naming a real person ("Talk to Maria before you do anything") counters the scammer's "don't tell anyone" with a person, not a principle. The FBI's point that "the longer scammers talk to victims, the more successful they are" supports a next step of "hang up" over "ask them questions".
- Evidence: [SRC] FTC report, "Hearing Directly from Older Adults About FTC Impersonators", pp. 32–33: "These scammers coach people on what to say to bank employees and tell people not to speak to friends or family members." Accessed 2026-11-28.
            [SRC] https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams: "Not sure if it's a scam? Talk to someone you trust — a friend, a family member, a neighbor." https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams: scammers "don't want you to have time to think … or talk to someone you trust." Accessed 2026-11-27. (`ftc-tech-support-scams.md`, `ftc-gift-card-scams.md`)
            [SRC] https://www.fbi.gov/news/stories/scammers-target-older-adult-victims: "The best way to avoid scams is to ignore unsolicited communications, especially calls from unknown numbers. The longer scammers talk to victims, the more successful they are with the scam." Accessed 2026-11-27. (`fbi-scammers-target-older-adults.md`)

**R01-F8: The advice that prevents a loss is the same short set across FTC pages: slow down, don't pay by gift card, wire, crypto or bank transfer, contact the company or person through a number you already know, don't trust caller ID, and don't click links in unexpected messages.**
- Reasoning: the playbook already restates these per type. U4 confirms they're the right core and adds nothing new to them. The one step the U3 wording fix made conditional (sign-in codes) stays conditional.
- Evidence: [SRC] https://consumer.ftc.gov/articles/scammers-use-fake-emergencies-steal-your-money ("Resist the pressure … Hang up"; "Use a phone number you know is right"); https://consumer.ftc.gov/articles/how-avoid-government-impersonation-scam ("Don't trust your caller ID"; "Don't click on links in unexpected emails, texts, or social media messages"); https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams (gift cards, wires, crypto and payment apps are "like using cash"). Accessed 2026-11-27. (`ftc-fake-emergencies.md`, `ftc-government-impersonation.md`, `ftc-tech-support-scams.md`)

**R01-F9: After a loss, speed matters but recovery is unlikely, so the after-loss path should push one fast call (bank, card or gift card company) and not promise the money back.**
- Reasoning: the FBI says rapid reporting can sometimes support recovery, but recovering money "is challenging and unlikely". The FTC refers older adults with significant losses to the DOJ National Elder Fraud Hotline (KB-F15). The copy must not promise money back, and must not blame (R00-F2).
- Evidence: [SRC] https://www.fbi.gov/news/stories/scammers-target-older-adult-victims (Miller: "recovering money lost in scams, especially those originating overseas, is challenging and unlikely"), accessed 2026-11-27; https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams, "What To Do If You Gave a Gift Card to a Scammer" ("Report the gift card scam to the gift card company right away"), accessed 2026-11-27; FTC press release of 2026-10-19 on referrals to the National Elder Fraud Hotline, accessed 2026-11-28.

## Implications

- D2 and the playbook: no new scam type is needed. Two wording checks for U7: (1) every scam type whose `warning signs` include a payment method should have its next step name that payment when the message asks for it (R01-F4); (2) the `family_emergency` and `government_impostor` steps should lead with "hang up" for calls (R01-F7).
- D1: the trusted-person field has the strongest evidence of any onboarding field (R01-F7). How the message arrived (call, text, email, letter) would let the app tailor "hang up" against "don't click" (R01-F3). It's a candidate for U5, not a decision.
- Fixtures: the set covers all five overrepresented types (R01-F2) and two described calls (R01-F3). No change needed for U4.

## Open questions

**R01-Q1: Should the app say anything to a helper who checks a message for someone else?** The FTC's third-party reports show much higher median losses (footnote 73, p. 23: $6,500 for 80+), so a family member checking is a real case. vision.md names the older adult as the user and the helper as someone the app brings in. [INFERENCE, med] the current flow already works for a helper pasting on someone's behalf. No change unless U5 finds the copy reads wrong for them.
