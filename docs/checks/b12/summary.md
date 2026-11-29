# B12 static P8 check

Status: an independent review of the baseline README passed. B12-R1 and B12-R2 are resolved, and the static P8 and environment checks pass. The raw review records are not published. Line references below point at the B12 version of the README, which was rewritten later in B16.

## Review responses

- B12-R1: P4 now distinguishes unvetted shapes from allowlisted playbook contacts, covers unvetted echoes, checks exact contact records, and retains the spelled-out-form limitation. See `README.md:86` at B12.
- B12-R2: Local checks, the foreground dev server and the focused two-fixture smoke command now use separate instructions and terminal blocks. The README explains the valid-key and quota requirement, expected P5 `INCONCLUSIVE`, and expected exit 1. See `README.md:64-84` at B12.

## P8 and environment inventory

The README covers local setup, the active environment variable, request flow, privacy and limits, persistence, checks, shipped work and next steps. The app reads `GEMINI_API_KEY`; the README environment table and `.env.example` list the same name. The three Vercel Supabase variables remain disclosed as unused and are not requested locally. No values were recorded.

The final static check covers required README headings, environment-name parity, local Markdown link targets and evidence JSON syntax. The review found nine local README links. No app source changed. Drafting and review made no build, test, fixture, browser, Gemini or production request.
