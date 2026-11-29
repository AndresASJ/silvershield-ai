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
| `key-facts.md` | Facts from the saved sources as claim blocks (KB-F1…): what SilverShield does and how it talks, elder-fraud numbers, verified reporting contacts; KB-F24–F35 added in U4 (Gemini terms and limits, Supabase, Vercel, FTC 2025 data, WCAG sizes, phone ownership); KB-F36–F37 added in U7 (Vercel WAF rate limiting, request headers); KB-F37 updated in B5 with the header spoof probe; KB-F38 added in B14 (private personal GitHub repositories cannot grant read-only collaborator access) | started 2026-11-27; U4/U7/B5 updates 2026-11-28; B14 access update 2026-11-29 |
| `vision.md` | Who the app is for, how it must feel, what we won't build, how the helper is brought in | written 2026-11-27; helper section updated 2026-11-28 (U6) |
| `users.md` | Who checks a message, how scams reach them, what they need from the screen, evidence for each onboarding field | written 2026-11-28 (U4, from R00–R02) |
| `voice.md` | How the app talks: rules, words to use and avoid, sample sentences, privacy line | written 2026-11-28 (U4, from KB-F1–F6 and R00–R03) |
| `scam-playbook.json` | Contacts plus 11 scam types (matching `ScamType` in `src/lib/guidance.ts`): warning signs, vetted steps, what to do if already caught, which contacts apply, each sourced. The app's lookup RAG reads this same file | types written 2026-11-27 (U3 prep); B6 (2026-11-28) put "Hang up" first in `family_emergency`, added the gift card step to `tech_support` and `government_impostor` and the sign-in code step to `phishing` and `other_scam`; the medium-risk fix (2026-11-28) reworded two `family_emergency` steps so they no longer assume the message said someone is in trouble or asked for secrecy (`docs/checks/medium-risk-fix/`) |

## Research notes (`docs/research/notes/`, U4, 2026-11-28)

Claim blocks R00-F1… with sources, implications for D1–D6 and open questions. The two `*-observed.txt` files hold read-only account observations.

| File | Covers |
|---|---|
| `r00-silvershield.md` | Who SilverShield serves, shame-free tone, "we will never" lines, describe-it input |
| `r01-scams-and-advice.md` | Costliest scams for 60+, phone vs text vs social, payment methods, advice that prevents a loss |
| `r02-accessibility.md` | Older readers' needs, WCAG sizes, motion, forms, phone ownership |
| `r03-gemini-terms-and-limits.md` | Gemini free-tier data use, EEA/UK rule, what the app sends, observed limits |
| `r04-supabase-and-vercel.md` | Supabase pausing, Vercel protection and Hobby access, D3 options |
| `r03-observed.txt`, `r04-observed.txt` | AI Studio rate-limit table; Vercel protection settings, URL status codes, Supabase status |

## Decisions from the arena (`docs/research/arena/u6/`, U6, 2026-11-28)

| File | What it holds |
|---|---|
| `extras.md` | D5's historical U6 ranking and accepted design: the share note, then tap-to-call. Both extras were cut from this submission and remain future work |
| `synthesis.md` | Base (C), grafts with their source, synthesis and judge scores and where they disagree, a superseded draft, verification result |
| `verdict.md` | The judge's scores, checked claims and recommended ranking |
| `rubric.md`, `candidate-a.md`, `candidate-b.md`, `candidate-c.md` | The judge's scoring criteria and the three candidate rankings. The candidate and judge prompts are not published |
| `lead-probe.mjs` | Local Node probe for extra 1's contact rule: hand-written cases and saved fixture runs. No network |

## Build plan (U7, 2026-11-28)

| File | What it holds |
|---|---|
| `docs/plan.md` | The build plan: settled D1–D4 and D6 contracts (request and response shapes, contact guard, persistence, personal data, abuse and quota), build units B1–B14 in current order, E1–E2 design specs and checks retained as future work but cut from this submission, verification map for P1–P8 and W, Gemini call budget, access steps, release decisions |
| `docs/research/reviews/round1-response.md` | Answers to every objection in the one independent plan review. The raw review is not published |
| `docs/research/u7/contact-spike.mjs`, `contact-spike.out.txt` | Local probe for the contact detector, masking and guard against fixtures and 50 saved answers. No network |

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
| `privacy-policy.md` | https://www.silvershield.ai/documents/privacy-policy.pdf (also the footer "Privacy Policy" button), last updated 2026-11-13, accessed 2026-11-28 | Collects conversation content and records calls; stores all conversation history in its database; "uses AI to generate responses"; shares data with unnamed "service providers"; doesn't sell personal information; retention "only as long as necessary"; no AI vendor named |
| `terms-of-service.md` | https://www.silvershield.ai/ footer "Terms of Service" button (PDF), last updated 2026-11-13, accessed 2026-11-28 | Phone line answered by an AI assistant, calls recorded and transcribed; "Third-Party Products" includes artificial intelligence tools |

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

Added in U4, accessed 2026-11-28:

| File | URL | Covers |
|---|---|---|
| `ftc-protecting-older-consumers-2025-2026.md` | https://www.govinfo.gov/content/pkg/CMR-FT1-00203240/pdf/CMR-FT1-00203240.pdf (landing page https://www.ftc.gov/reports/protecting-older-consumers-2025-2026-report-federal-trade-commission) | FTC report to Congress, Oct 2026: 2025 Sentinel data for 60+ by fraud type, contact method, payment method; FTC impersonator accounts. PDF text; cite printed page numbers |
| `ftc-older-consumers-2026-press-release.md` | https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-issues-annual-report-congress-agencys-actions-protect-older-adults | Press release summarising the report |
| `wai-older-users.md` | https://www.w3.org/WAI/older-users/ | Age-related impairments; WCAG covers most older-user needs |
| `wai-developing-for-older-people.md` | https://www.w3.org/WAI/older-users/developing/ | WCAG criteria and techniques mapped to older users' needs |
| `wai-age-literature-review.md` | https://www.w3.org/TR/wai-age-literature/ | Literature review, W3C Working Draft 14 May 2008: font size, forms, personal questions |
| `wcag22-target-size-minimum.md` | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | SC 2.5.8 (24 px), mentions 2.5.5 (44 px) |
| `wcag22-resize-text.md` | https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html | SC 1.4.4, 200% resize |
| `pew-mobile-fact-sheet.md` | https://www.pewresearch.org/internet/fact-sheet/mobile/ | Cellphone and smartphone ownership and dependency by age, 2026 |

Tried and not saved: `consumer.ftc.gov/articles/family-emergency-scams` and `consumer.ftc.gov/features/imposters` (no usable content), `reportfraud.ftc.gov` (JavaScript app; cite the URL only).

## Sources: vendors (`vendors/sources/`, accessed 2026-11-27)

| File | URL | Covers |
|---|---|---|
| `mistral-usage-limits.md` | https://docs.mistral.ai/admin/billing-usage/usage-limits | Mistral's free mode has no API access; the API needs billing (pay-as-you-go) |
| `gemini-rate-limits.md` | https://aistudio.google.com/docs/rate-limits | Gemini limits apply per project, not per API key; RPM, TPM and RPD; live values per model in AI Studio |
| `groq-rate-limits.md` | https://console.groq.com/docs/rate-limits | Groq limits per organization; table lists 30 RPM and 1K RPD for gpt-oss and Qwen models, described as Developer plan base limits |
| `cerebras-rate-limits.md` | https://inference-docs.cerebras.ai/support/rate-limits | Cerebras has no permanent free tier: $5 trial credits for 30 days, after adding a payment method |

Added in U4, accessed 2026-11-28:

| File | URL | Covers |
|---|---|---|
| `gemini-api-terms.md` | https://ai.google.dev/gemini-api/terms (served from https://aistudio.google.com/docs/terms) | Gemini API Additional Terms, effective 2026-03-23: unpaid vs paid data use, human review, EEA/CH/UK paid-only, age rule |
| `gemini-pricing.md` | https://ai.google.dev/gemini-api/docs/pricing | Per-model free vs paid; "Used to improve our products" row |
| `gemini-rate-limits-full.md` | https://ai.google.dev/gemini-api/docs/rate-limits | Full rate-limit page: per project, RPD resets midnight Pacific, usage tiers, where to see live limits |
| `gemini-logs-datasets.md` | https://aistudio.google.com/docs/logs-datasets | AI Studio request logs: paid tier only, 55-day default retention |
| `gemini-logs-policy.md` | https://aistudio.google.com/docs/logs-policy | Data logging and sharing policy |
| `gemini-available-regions.md` | https://aistudio.google.com/docs/available-regions | Countries where the API is offered |
| `supabase-free-project-pausing.md` | https://supabase.com/docs/guides/platform/free-project-pausing | Pausing after a week of low activity, warning emails, one-year restore |
| `supabase-pricing.md` | https://supabase.com/pricing (excerpt via https://supabase.com/llms-full.txt) | Free plan limits, pausing row, no backups on Free |
| `supabase-billing.md` | https://supabase.com/docs/guides/platform/billing-on-supabase | Free plan project limit and usage quotas |
| `vercel-deployment-protection.md` | https://vercel.com/docs/deployment-protection | Standard Protection, All Deployments, Password Protection pricing |
| `vercel-authentication.md` | https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication | Who can open protected deployments; Hobby one external user |
| `vercel-bypass-protection.md` | https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection | Shareable Links, bypass for automation, exceptions |
| `vercel-hobby-plan.md` | https://vercel.com/docs/plans/hobby | Hobby vs Pro: no team collaboration, 1-hour runtime logs |

Added in U7, accessed 2026-11-28:

| File | URL | Covers |
|---|---|---|
| `vercel-waf-rate-limiting.md` | https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting | Rate limiting on all plans; Hobby limits (one rule, 10 s–10 min fixed window, IP or JA4 key) |
| `vercel-waf-custom-rules.md` | https://vercel.com/docs/vercel-firewall/vercel-waf/custom-rules | Custom rules; `vercel.json` supports only challenge and deny |
| `vercel-waf-rule-configuration.md` | https://vercel.com/docs/vercel-firewall/vercel-waf/rule-configuration | Rule parameters and operators, including header "Does not exist" |
| `vercel-request-headers.md` | https://vercel.com/docs/headers/request-headers | `x-forwarded-for` overwritten against spoofing; `x-vercel-ip-country` |

Added in B14, accessed 2026-11-29:

| File | URL | Covers |
|---|---|---|
| `github-personal-repository-permissions.md` | https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository | Private personal repositories grant collaborators read and write access; read-only collaborator access is unavailable |
