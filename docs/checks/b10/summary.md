# B10 checks: the edge rate limit

Production: `https://silvershield-ai.vercel.app`, deployment `dpl_4271X336oPCXGYACouAGHC45an13` serving `988f0d8`. The rule is a project firewall setting, so B10 needed no app deploy.

## The rule

| Field | Value |
|---|---|
| Name, ID | "Guidance POST limit", `rule_guidance_post_limit_Vof3aH` |
| Conditions (AND) | path equals `/api/guidance`; method equals `POST`. No header condition, so no exemption |
| Action | rate limit, fixed window, 600 s, 30 requests, key `ip`, when exceeded `rate_limit` (429) |
| Published | 2026-11-29T00:18:42Z, Vercel CLI 68.0.0 (`vercel firewall rules add` then `vercel firewall publish`) |
| Plan | Hobby. Neither command showed a pricing step, a charge or an upgrade. The CLI's only prompts were "Create this rule?" and a publish confirmation whose single listed effect was "Makes 1 draft change live for silvershield-ai immediately." The rule was approved before it was added |

Exported config: `firewall-config-active.json` (`GET /v1/security/firewall/config/active`, version 1, `firewallEnabled: true`) and `rules-export.json` (`vercel firewall rules list --json`). The CLI transcripts (`rules add`, the draft diff, `publish`, `rules inspect` and firewall status) are kept locally and not published.

No dashboard screenshot: the rule was made through the CLI, without a dashboard session. The JSON export is the record of the live config. The screenshots here are of the app.

## Results

Driver: `node scripts/browser/check-b10.mjs <url> <out> burst|after` (fetch from Node for the POSTs, playwright-core with Chromium 153.0.8010.12 for the browser submits). Nothing else was sending from this machine: no other check process was running, and the rule was 85 s old when the burst started, so no earlier traffic was counted.

| Check (plan B10) | Production | Evidence |
|---|---|---|
| Requests 1–30, empty message, 00:20:07.110Z–00:20:09.158Z: 400 JSON from the function | VERIFIED (30 of 30) | `production/results-burst.json` `requests[0..29]` |
| Request 31, 00:20:09.249Z: 429 from the edge | VERIFIED | same, `requests[30]` |
| Browser submit in the window, no interception (`bank-login-text`, helper Maria), 00:20:11.862Z: the request got 429; the page shows "We couldn't check this message just now.", "Show the message to Maria before you do anything.", AARP 877-908-3360; no High, Medium or Low; no error page; focus on the heading | VERIFIED | `results-burst.json` check 3; `production/browser-submit-in-window.png` |
| `x-second-look-test-failure: timeout`, an empty value and `bogus`, 00:20:12.445Z–00:20:12.498Z: 429 from the edge | VERIFIED (3 of 3) | `results-burst.json` `requests[31..33]` |
| After the window, one normal submit (`pharmacy-ready-text`, helper Maria) at 00:31:36.173Z, 11 min 24 s after the burst's last request: 200, no `x-vercel-mitigated`, answer "Low risk. This looks like a normal message.", no console errors | VERIFIED | `production/results-after.json`; `production/after-window-normal.png` |

How "from the edge" is read: each 400 carries an `x-vercel-id` with two region hops (`iad1::iad1::…`, edge then function) and no `x-vercel-mitigated`. Each 429 has one hop (`iad1::…`), `x-vercel-mitigated: deny` and Vercel's own JSON body `{"error":{"code":"429","message":"Too Many Requests",…}}`, so the function never ran. Every request went through `iad1`, so the per-region counter didn't split the burst.

The header requests sent an empty message on purpose. Had one slipped past the edge, it would have got the function's 400 and still cost no Gemini call. The edge rule ignores the body, so the result is the same as with a real message.

Chromium logged one expected console line, "Failed to load resource: the server responded with a status of 429 ()", for the refused request.

## Gemini calls

Total 1. Burst: 0, since every request that reached the function had an empty message and got 400, and the browser submit and the header requests were refused at the edge. After the window: 1, the normal submit, which came back with a risk level, so it was an AI answer and not a fallback.

## Window and boundary

Vercel doesn't say whether a fixed window starts at the first counted request or on a clock boundary. The burst started at 00:20:07Z, just after a 10-minute mark, and took 5.4 s, so it fit inside one window either way. The after-window submit came 11 min 24 s after the last refused request, past the end of the window under either reading. These checks don't show which reading is right, and don't test the exact second the counter resets.

Last request from this machine: 2026-11-29T00:31:36Z. Its window holds 1 request, so the next run from this IP has 29 left until that window ends (00:41:36Z at the latest).

## Limits

- One IP and one region (`iad1`). Per-region counting and many-IP traffic aren't tested; the README lists both as things the rule doesn't stop.
- The CLI path showed no pricing dialog. The docs say the dashboard shows one the first time; it wasn't seen here.
