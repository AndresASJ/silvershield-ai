# R04: Supabase free-project pausing and Vercel Hobby access

Unit U4, 2026-11-28. Feeds D3 (persistence), D6 (abuse, quota, reviewer access) and the submission step (G6: deployment access for the reviewer).

Vendor docs are saved under `docs/kb/vendors/sources/` (git-ignored). What our own projects are set to is in `r04-observed.txt` next to this file. Vendor defaults and our observed settings are kept in separate claims below.

## Supabase: vendor rules

**R04-F1: Supabase pauses a Free plan project after about a week of low database activity, emails the owner about a week before and again once it's paused, and lets the owner restore it from the dashboard for up to a year. Paid plans are never paused.**
- Reasoning: if the app ever depends on Supabase, a quiet week turns that feature off until the project owner clicks "Resume project". Reviewers may open the app days after submission (due Sun 2026-11-29 09:00 ET). Only the owner can resume, so a paused project during review is a failure the reviewer can't fix.
- Evidence: [SRC] https://supabase.com/docs/guides/platform/free-project-pausing, sections "How automatic pausing works" ("does not receive sufficient user database activity over the past week"; "Supabase sends two emails to the project owner"), "Restoring a paused project" ("up to 1 year after it was paused"; "Click Resume project"). Accessed 2026-11-28. (`supabase-free-project-pausing.md`)
            [SRC] https://supabase.com/pricing (via https://supabase.com/llms-full.txt, "Pricing"): "Free projects are paused after 1 week of inactivity"; feature table "Pausing: After 1 week of inactivity / Never" (Pro, Team, Enterprise). Accessed 2026-11-28. (`supabase-pricing.md`)
- Revision note: some third-party pages still quote a 90-day restore window (a 2024 changelog). Supabase's current docs say one year.

**R04-F2: Supabase says a few user requests to the database each day keep a project from pausing, but it doesn't publish a threshold.**
- Reasoning: an app that writes or reads on every guidance request stays awake while anyone uses it. The risk is a quiet stretch during review, not steady use. A scheduled keep-alive ping would work around it. That's a workaround to avoid unless D3 makes Supabase necessary.
- Evidence: [SRC] same page: "Typically a few user requests to the database each day over the previous week is enough to keep the project from being paused." Accessed 2026-11-28.
            [INFERENCE, med] a daily ping counts as "user requests"; Supabase calls it typical, not guaranteed.

**R04-F3: The Free plan includes a 500 MB database per project, 5 GB egress, two active free projects per owner, and no automatic backups.**
- Reasoning: storage size is no constraint for anything this app would keep (counters or short records). Losing data is: nothing on the Free plan backs it up, so stored data should be disposable.
- Evidence: [SRC] https://supabase.com/docs/guides/platform/billing-on-supabase, "Free Plan" and the usage table (Database Size 500 MB per project, Egress 5 GB). Pricing feature table: "Automatic backups: Not included" (Free). Accessed 2026-11-28. (`supabase-billing.md`, `supabase-pricing.md`)

## Supabase: our project

**R04-F4: Our Supabase project `silvershield-ai` (us-east-1, created 2026-11-27 22:21 UTC) is active and healthy, and the app doesn't use it.**
- Reasoning: no table, no client code, so pausing can't break anything today. It starts to matter only if D3 adds persistence.
- Evidence: [EXP] `supabase projects list -o json` on 2026-11-28: status `ACTIVE_HEALTHY` (`r04-observed.txt`). README "Environment variables": the three Supabase variables are marked "not used yet". `grep -rn supabase src/` finds no client.

## Vercel: vendor rules

**R04-F5: Vercel's Standard Protection, available on every plan, puts Vercel Authentication in front of every deployment URL except production domains. Production domains stay public.**
- Reasoning: preview and per-deployment URLs (`<project>-<hash>-<team>.vercel.app`) ask for a Vercel login. The production domain does not. A reviewer needs only the production URL. Sending them a preview link would put a login wall in front of them.
- Evidence: [SRC] https://vercel.com/docs/deployment-protection, sections "Choose which URLs to protect" and "Standard Protection" ("protects all domains except production domains"; "available on all plans"). Accessed 2026-11-28. (`vercel-deployment-protection.md`)
            [SRC] https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication, "Who can access protected deployments?". Accessed 2026-11-28. (`vercel-authentication.md`)

**R04-F6: On Hobby there are no team seats or roles. Password Protection isn't available. A protected deployment can be opened by one approved external Vercel user per account, or by anyone holding a Shareable Link.**
- Reasoning: "access to the Vercel deployment" for the reviewer (assignment deliverables) can mean three different things on Hobby: (a) the public production URL, which needs nothing; (b) approving the reviewer's access request to protected deployments (one external user allowed); (c) a Shareable Link to a branch deployment. Adding the reviewer to the Vercel team as a member isn't possible on Hobby: team collaboration and RBAC are Pro features. Each of (b) and (c) is an invitation and needs explicit approval.
- Evidence: [SRC] https://vercel.com/docs/plans/hobby, "Comparing Hobby and Pro plans": "Team collaboration features: - / Yes", "RBAC available: N/A". Accessed 2026-11-28. (`vercel-hobby-plan.md`)
            [SRC] vercel-authentication page, "Access requests": "Those on the Hobby plan can only have one external user per account." Accessed 2026-11-28.
            [SRC] https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection, "Shareable Links" ("available on all plans"); deployment-protection page, "Password Protection pricing": Hobby "Not available". Accessed 2026-11-28. (`vercel-bypass-protection.md`)

**R04-F7: Hobby keeps one hour of runtime logs.**
- Reasoning: if abuse or a quota spike happens overnight, the logs that would explain it are gone by morning. The app also can't count usage after the fact without storing something. That argues for a small counter if D6 needs evidence, not for storing messages.
- Evidence: [SRC] vercel-hobby-plan page, comparison table: "Runtime Logs: 1 hour of logs" (Hobby). Accessed 2026-11-28.

## Vercel: our project

**R04-F8: Our Vercel project uses Standard Protection with Vercel Authentication and no bypasses. The production URL answers publicly; per-deployment and branch URLs redirect to Vercel login.**
- Reasoning: this matches the vendor default in R04-F5 and is what we want. Reviewers open https://silvershield-ai.vercel.app with no account. Nothing needs changing for review access to the app itself.
- Evidence: [EXP] 2026-11-28, read-only (`r04-observed.txt`): `vercel api /v9/projects/silvershield-ai` → `ssoProtection.deploymentType: "all_except_custom_domains"`, `passwordProtection: null`, `trustedIps: null`, no protection-bypass secrets. `curl` → `https://silvershield-ai.vercel.app/` 200; `https://silvershield-95nrq4w6f-asj17.vercel.app/` and `https://silvershield-ai-git-main-asj17.vercel.app/` 302 to `vercel.com/sso-api`.
            [INFERENCE, high] `all_except_custom_domains` is the API name for the dashboard's Standard Protection. The observed 200/302 split is what Standard Protection describes.

## Implications and options (not decisions)

D3, persistence. Options, with what R03 and R04 say about each:

| Option | What's stored | Earns its place? | Risks |
|---|---|---|---|
| A. Nothing on the server | Onboarding in the browser only (localStorage), nothing in Supabase | Yes for the baseline: no accounts (brief), nothing to pause, nothing to leak | README must explain why Supabase is unused; reviewers may expect a DB |
| B. Anonymous outcome counts | Per request: timestamp, risk, scam type, source (ai/fallback). No message, no names, no IP | Gives the README and D6 real usage numbers that Hobby's 1-hour logs lose (R04-F7) | Paused project means writes fail; must fail soft and never block guidance (R04-F1) |
| C. Rate-limit counters | Per hashed IP per minute/day | Protects the shared 15 RPM / 500 RPD Gemini quota (R03-F10) across serverless instances | Same pausing risk; a counter that fails closed would block users, so fail open |
| D. Message text | The paste | No. It's personal data Google already advises against sending (R03-F1); storing it adds exposure with no user benefit, and the app has no accounts to show history | Contradicts the README line "does not save your message" (R03 implication 1) |

[INFERENCE, med] B and C can share one table and one write per request, which also keeps the project awake (R04-F2) for as long as anyone uses the app. Neither should run on the request's critical path without a short timeout.

D6, reviewer access and abuse:
- Send reviewers the production URL only (R04-F8). Don't send deployment-specific URLs.
- If "Vercel deployment access" for vamsi means the dashboard, Hobby can't add a member (R04-F6). The options are production URL only, one approved access request, or a Shareable Link. All but the first are invitations and need approval.
- If D3 lands on B or C: before submission, record that Supabase pausing needs about a week of silence (R04-F1), and either accept the risk with a fail-soft path or plan a keep-alive.

## Open questions

**R04-Q1: Does the assignment's "access for vamsi@silvershield.ai: … the Vercel deployment" mean the public URL or dashboard access?** Open until G6. Production URL works today without any action.

**R04-Q2: Would a once-a-day keep-alive request satisfy Supabase's activity check?** Supabase calls a few requests a day "typically" enough (R04-F2). Untested; matters only if D3 picks B or C.
