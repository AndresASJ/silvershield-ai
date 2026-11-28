# Knowledge base index

Read this file before starting a unit, then the files it points to for that unit. The KB is searched with grep; there is no vector store (decision D7).

Rules:
- Every design decision cites a KB entry (claim ID or file) or a check result.
- New facts go into the KB with their evidence.
- If a choice conflicts with `vision.md`, stop and log it in `docs/journal/decisions.tsv`.
- Saved source pages under `*/sources/` are a local reference cache (git-ignored, third-party text). The URLs below let anyone re-fetch them.

## Curated files

| File | What it holds | Status |
|---|---|---|
| `key-facts.md` | Facts from the saved sources as claim blocks (KB-F1…): what SilverShield does and how it talks, elder-fraud numbers, verified reporting contacts | started 2026-11-27 |
| `vision.md` | Who the app is for, how it must feel, what we won't build | written 2026-11-27; name still open |
| `users.md` | Older adults' reading needs, fears, how scams reach them | U4 (R01, R02) |
| `voice.md` | How the app talks: tone, words to use and avoid, sample sentences | U4, from KB-F1–F6 |
| `scam-playbook.json` | Contacts plus 11 scam types (matching `ScamType` in `src/lib/guidance.ts`): warning signs, vetted steps, what to do if already caught, which contacts apply, each sourced. The app's lookup RAG reads this same file | types written 2026-11-27 (U3 prep) |

## Sources: SilverShield (`silvershield/sources/`, accessed 2026-11-27)

| File | URL | Covers |
|---|---|---|
| `home.md` | https://www.silvershield.ai/ | Product: forward a text, email, link or number, or call; answer states what it is, what to do, what we did; SPI score; community warnings; FAQ |
| `pricing.md` | https://www.silvershield.ai/pricing | $5/month or $50/year; one-click FTC and CFPB reports; licensing for credit unions, banks, communities |
| `for-credit-unions.md` | https://www.silvershield.ai/for/credit-unions | Pitch to credit unions |
| `for-banks.md` | https://www.silvershield.ai/for/banks | Pitch to banks |
| `for-communities.md` | https://www.silvershield.ai/for/communities | Pitch to aging offices and community groups |
| `partners.md` | https://www.silvershield.ai/partners | Partner list (NY State Office for the Aging, Florida Dept of Elder Affairs, Lifespan, AARP AgeTech Collaborative, CAFE, others) |
| `contact.md` | https://www.silvershield.ai/contact | Contact form |
| `resources.md` | https://www.silvershield.ai/resources | Article list |
| `article-scammers-want-you-to-panic.md` | https://www.silvershield.ai/resources/scammers-want-you-to-panic-heres-how-to | Dutchess County aging office: urgency, pause, high/medium/low risk answers, "describe it" works too |
| `article-fake-account-renewal-email.md` | https://www.silvershield.ai/resources/fake-account-renewal-email-scam | Renewal-email → refund-call scam; 24.4% poll |
| `article-what-a-scam-really-costs.md` | https://www.silvershield.ai/resources/what-a-scam-really-costs | Lifespan of Greater Rochester: $102,000 average loss, emotional cost, recovery steps |

## Sources: scams, reporting, accessibility (`scams/sources/`, accessed 2026-11-27)

| File | URL | Covers |
|---|---|---|
| `ic3-2025-annual-report-elder-section.md` | https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf (pp. 44–48) | 60+ complaints, losses, crime types, three-year comparison. No standalone 2025 Elder Fraud Report exists on ic3.gov; newest is 2023 |
| `ic3-elder-fraud-page.md` | https://www.ic3.gov/crimeinfo/elderfraud | IC3 elder fraud overview |
| `fbi-scammers-target-older-adults.md` | https://www.fbi.gov/news/stories/scammers-target-older-adult-victims | FBI story on 2025 elder figures |
| `ftc-tech-support-scams.md` | https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams | Tech support scams |
| `ftc-fake-emergencies.md` | https://consumer.ftc.gov/articles/scammers-use-fake-emergencies-steal-your-money | Family emergency / grandparent scams |
| `ftc-phishing.md` | https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams | Phishing emails and texts |
| `ftc-spam-text-messages.md` | https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages | Scam texts, reporting to 7726 |
| `ftc-romance-scams.md` | https://consumer.ftc.gov/articles/what-know-about-romance-scams | Romance scams |
| `ftc-government-impersonation.md` | https://consumer.ftc.gov/articles/how-avoid-government-impersonation-scam | Government impersonators |
| `ftc-gift-card-scams.md` | https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams | Gift card payment demands |
| `aarp-fraud-watch-helpline.md` | https://www.aarp.org/money/scams-fraud/helpline/ | AARP Fraud Watch Network Helpline |
| `doj-elder-fraud-hotline.md` | https://ovc.ojp.gov/program/stop-elder-fraud/providing-help-restoring-hope | National Elder Fraud Hotline |
| `ftc-verification-code-alert.md` | https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-why-would-someone-ask-me-it | Sign-in (verification) codes: never share one; anyone who asks is a scammer |
| `wcag22-contrast-minimum.md` | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | WCAG 2.2 SC 1.4.3 contrast |

Tried and not saved: `consumer.ftc.gov/articles/family-emergency-scams` and `consumer.ftc.gov/features/imposters` (no usable content), `reportfraud.ftc.gov` (JavaScript app; cite the URL only).

## Sources: vendors (`vendors/sources/`, accessed 2026-11-27)

| File | URL | Covers |
|---|---|---|
| `mistral-usage-limits.md` | https://docs.mistral.ai/admin/billing-usage/usage-limits | Mistral's free mode has no API access; the API needs billing (pay-as-you-go) |
| `gemini-rate-limits.md` | https://aistudio.google.com/docs/rate-limits | Gemini limits apply per project, not per API key; RPM, TPM and RPD; live values per model in AI Studio |
| `groq-rate-limits.md` | https://console.groq.com/docs/rate-limits | Groq limits per organization; table lists 30 RPM and 1K RPD for gpt-oss and Qwen models, described as Developer plan base limits |
| `cerebras-rate-limits.md` | https://inference-docs.cerebras.ai/support/rate-limits | Cerebras has no permanent free tier: $5 trial credits for 30 days, after adding a payment method |
