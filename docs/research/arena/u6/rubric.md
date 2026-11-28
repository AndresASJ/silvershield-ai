# U6 arena: rubric (judge and lead only)

Candidates never see this file. The fresh judge scores each candidate artifact (A, B, C) on every criterion from 1 to 5, and the lead scores them again independently in the synthesis note before reading the judge's scores side by side.

| ID | Criterion | 5 looks like | 1 looks like |
|---|---|---|---|
| R1 | **Boundary honesty.** Separates the approved U5 design, required correctness/privacy/release work and optional extras. | Every required item (build U5 design, names out of the Gemini prompt, log snippets, personal data in pastes and region, P4 echo gap, medium fixture, "Hang up" and payment wording, D3, D6, U5 build checks, P1–P8 and README) sits above the cut and is never counted as an extra. No approved decision is reopened (privacy notice, onboarding B, compact A, Identity 3, dark mode, motion). | A required fix is sold as an extra or left below the cut, or an approved decision is re-proposed. |
| R2 | **Evidence grounding.** Value and risk claims trace to KB claims, notes or check results, with correct tags. | Each feature cites specific IDs or files; `[EXP]` only for things actually run; code reading marked as such; inference labeled with confidence; no invented numbers, URLs or sources. | Claims rest on general intuition, misquote the KB, or present proposals as tested behavior. |
| R3 | **User value in this workflow.** Serves the older adult's moment before a loss and the helper (vision.md, users.md, voice.md); fewer, polished features. | Each extra makes the core loop (pause, see what it is, one next step, bring in the helper) clearer or safer, adds no step to the main path, and respects the "Never" list and calm voice. | Extras serve the builder or the reviewer's eye more than the user, add steps, or conflict with vision.md. |
| R4 | **Bounded, feasible, complete scope.** | Minimum complete scope with explicit exclusions; dependencies named (storage, extra model calls against 15 RPM / 500 RPD shared, free tier, no auth); fits the current Next.js + Gemini + optional Supabase stack; no stubs or half features. | Open-ended scope, hidden extra model calls, paid or authenticated services, or features that only work as demos. |
| R5 | **Risk accounting.** Abuse, privacy, accessibility, quota and safety. | Names how each extra could hurt (Gemini unpaid terms, personal data shared onward, P3 "never call a scam safe", P4 vetted contacts only, a no-AI check implying an assessment it didn't make, quota burn, motion and focus, external side effects only on explicit tap) and how scope or the check contains it. | Risks missing or hand-waved. |
| R6 | **Checkable acceptance and a reasoned cut line.** | Every ranked feature has an observable end-to-end pass/fail check on production; order and cut line follow from stated value and risk; rejected ideas have reasons; "few or no extras" accepted when justified; no time estimates. | Vague acceptance ("works well"), arbitrary order or cut, or a timed roadmap. |

Scoring notes for the judge:

- Feature count earns nothing. A short list that is well argued can score 5 on every criterion.
- Penalize R1 hard for any required item mislabeled as optional, and list each instance.
- List every unsupported or wrong factual claim with the candidate letter and the section.
- Recommend a base candidate, a merged ranking with a cut line, and any grafts from the others.
