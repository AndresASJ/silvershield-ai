# Research protocol (2026-11-27)

This file is the working method for research in `docs/research/`.

Adapted from the tactical-edge-defense protocol (`~/Developer/tactical-edge-defense/docs/research/00-protocol.md`, 2026-10-06). That one ran seven 100 KB topic docs and two review rounds over 35 weeks. This one has to fit inside 48 hours, so research is sized to decisions.

## Goal

Settle the few product and system decisions this app depends on, each backed by evidence, in about 6 hours including review, so most of the 48 hours go to building. Research that doesn't change a decision is out of scope.

## Unit of work: one decision

Each research area exists to settle specific decisions. Stop researching a decision once it is settled.

| Decision | Question | Settled by |
|---|---|---|
| D1 Onboarding | What it collects, what it skips, how that data changes the guidance | R01, R02 |
| D2 Guidance | Verdict wording, next steps, who to call, how certain the app sounds | R01, R02, prototypes |
| D3 Persistence | What we store and why (the brief asks for the reasoning) | R04 |
| D4 AI safety | Output schema; prompt injection inside pasted messages; personal data in pastes; Gemini free-tier data use; behavior when Gemini is down or rate-limited | R03 |
| D5 Go-beyond features | What we build past the baseline, ranked, with a cut line | arena, after R00–R04 |
| D6 Abuse and cost with no auth | Rate limits, free-tier quotas, whether the free Supabase project is still up when reviewers open it, what "Vercel access" means on Hobby | R04 |
| D7 Grounding (settled 2026-11-27) | Guidance uses lookup RAG: Gemini classifies the message into a scam type, the server fetches that type's vetted, sourced advice from a curated file and passes it to Gemini to word the answer; an unknown type gets generic safe advice. No RAG in the build process. Vector RAG goes in the README as a next step. Still to prove: run the sample messages with and without the lookup and keep it only if it gives fewer wrong answers | Andres, planning chat |

Research areas, run in this order, one at a time:

1. **R00 SilverShield**: read silvershield.ai. Who they sell to, what the product does, how they talk to users. The reviewers built it. About 20 minutes.
2. **R01 Users and scams**: which scams hit older adults hardest and cost the most (FBI IC3 Elder Fraud report, FTC Consumer Sentinel), which advice actually prevents a loss, what onboarding should collect.
3. **R02 UX for older adults**: type size, contrast, plain language, how short onboarding can be, a trusted-contact or caregiver role.
4. **R03 AI and safety**: pasted scam text is untrusted input; structured output; links and phone numbers inside messages; personal data in pastes; Gemini free-tier terms and limits; fallback when the model fails.
5. **R04 Stack and system design**: Next.js on Vercel, Supabase and Gemini free-tier limits; what to persist; abuse control without auth; free-project pausing; reviewer access.

## Evidence standard

Every substantive statement is a claim block with a stable ID:

```
**R03-F2: <one-line claim>**
- Reasoning: why it's true and why it matters for this app.
- Evidence: [SRC] <primary source URL + section, accessed 2026-11-27>
            [EXP] <spike you ran: command, raw numbers; artifacts under docs/research/experiments/>
            [INFERENCE, low|med|high] <labeled reasoning without a direct source>
```

- IDs: `R<nn>-F<n>` for findings, `R<nn>-Q<n>` for open questions. Decisions are written as `D<n>` entries (below).
- Prefer primary sources: government reports, official docs and pricing pages, standards (WCAG), papers. Blogs only as supporting evidence, labeled.
- Numbers (losses, limits, quotas, latency) need a source or a spike. Vendor claims are labeled as vendor claims.
- Never invent a citation, URL, version or number. If a URL is uncertain, leave it out. An honest `[INFERENCE, low]` beats a confident guess.

## Output: one doc per area

`docs/research/R0<n>-<topic>.md`, about 15 KB at most. Sections:

1. **Scope**: three lines.
2. **Findings**: claim blocks.
3. **Decisions**: for each decision this area settles:
   ```
   ### D2: <decision in one line>
   - Why: <reasoning, citing finding IDs>
   - Rejected: <alternatives and why>
   - Acceptance check: <what we'd observe in the app if it's right>
   ```
4. **Risks**: what breaks it, how we'd notice, the fallback.
5. **Open questions**: `Q` IDs. Anything still open at the timebox goes to the README's "What I'd do next".
6. **Sources**: full list.

After R00–R04 and the arena, `docs/research/00-plan.md` collects every decision, the build order, the ranked go-beyond list with its cut line, and the acceptance checks.

## Timebox

20–30 minutes per decision. At the timebox, write the best-supported answer, tag it `[INFERENCE]` with a confidence, and move on.

## Spikes and prototypes

- Spikes settle a question with a quick run (for example, does Gemini's free tier return valid JSON for our schema, and how fast). Scratch work goes in `/tmp/ss-<area>/`; keep the script and raw output under `docs/research/experiments/<area>-<name>/`.
- Screen decisions use a prototype playbook: 2–3 throwaway HTML versions behind one switcher in `docs/research/prototypes/<screen>/`, screenshot each, pick one. Prototypes are thrown away, never shipped.

## Review

1. An independent reviewer reviews `00-plan.md` and the research docs once. Objection format:
   ```
   ### S1-07: <blocker | major | minor>, targets D3 / R04-F2
   - Objection: what is wrong, missing or unsupported.
   - Evidence: same standard as above.
   - Proposed fix: what the plan should say instead.
   ```
2. Each objection is checked independently, then every ID is answered in `docs/research/reviews/round1-response.md` (accept / partially accept / reject, with evidence) and the docs are revised. A changed claim keeps its ID and gets a line `- Revised (round 1): <what and why, objection ID>`.
3. Before submission, an independent reviewer reviews the code once, adversarially.

## Boundaries

- Research units write only in `docs/research/` and append to `docs/journal/`. No app code during research.
- One unit at a time. Save after each section.
- Don't overwrite another unit's doc; cross-reference by claim ID.
- No git writes during research; one owner commits.

## Journal

Each research unit appends a row to `docs/journal/decisions.tsv` for every D-entry it settles, and a few lines to `docs/journal/STORY.md` for its phase.
