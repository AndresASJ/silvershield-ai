# Medium-risk fix: the "new number" text came back High

Fix commit `73419c264c9c7ea03d9ec3f2b27ee5103aa74ea7`, production deployment `dpl_BtNsJ8KCd1PfpGhbqdSuF2CybfWv` (Ready, matched to the commit's Vercel status in `github-status.json` and `deployment.txt`). Browser verification recorded at 2026-11-29T01:47:57.382Z.

## The bug (user evidence)

Andres pasted the exact `new-number-text` fixture on his real phone:

> Hi Grandma, it's Josh. I dropped my phone in the pool so this is my new number. Save this one and delete the old one. Text me back when you get this. Love you

The phone showed **High risk**, whatItIs "This is someone pretending to be your grandson. The main warning sign is that they claim to have a new number because of an accident.", and a more step "Tell someone else in the family, even though they said to keep it secret." The message has no secrecy, no trouble and no request for money or a code. Andres ruled this a bug, not a testing limit. It blocks B11.

The same phone session showed Get guidance above the keyboard with the typed text visible, and Andres confirmed the Low answer's green is clearly different from the teal brand. Those screenshots are Andres's; they are not archived in this repo, and one was dropped by an image limit. No device model or OS was given.

## Root cause

`regrade-saved.ts` regrades every saved AI answer for this fixture with the new check (no network). Output in `regrade-saved.out.txt`:

| Run | Risk | Unsupported claims |
|---|---|---|
| b6-production | high | secret, pretending, in trouble |
| b6-production-final-retry2 | high | secret, pretending, in trouble |
| b6-medium-new-number-run1 | medium | pretending, in trouble |
| b6-medium-new-number-run2 | medium | pretending, in trouble |
| b11-production | medium | secret, pretending, in trouble |

So the defect was in the accepted evidence all along; W never looked for it. Three places in the prompt and playbook produced it, first wrong step first:

1. **Risk rubric** (`src/lib/get-guidance.ts`, system instruction). High was defined by what the message asks for, and medium only as "When unsure". Nothing said to judge only the message, so the model scored the family-emergency pattern (which includes secrecy and money) rather than this text. 2 of 5 saved answers, plus the phone, were High.
2. **Wording example.** The plain-words rule gave "someone pretending to be your grandson" as the model sentence for every risk. 5 of 5 saved answers asserted the sender was pretending. voice.md rule 6 says "Sound sure only as far as we are."
3. **Playbook steps that state facts.** `family_emergency` steps read "ask if they're really in trouble" and "Tell someone else in the family, even though they said to keep it secret." The prompt's "omit conditional advice" rule can't catch a step that isn't phrased as a condition, so the model copied it whole. All five saved answers said "in trouble"; three had the secrecy step. Including the phone response, four of six carried the secrecy claim.

## The fix

- Prompt: "Judge only what the message itself says, never what a scam like it often asks for next." Medium gets a positive definition: something is off but it asks for none of the high-risk things, like someone who says they're family writing from a new number. whatItIs says only what the message says, and below high uses "someone who says they're your grandson". moreSteps must never write a step or sign as if the message said something it doesn't (secrecy, trouble, money). The "pretending" example is kept for high.
- Playbook `family_emergency` steps: "Call your family member on a number you know is theirs and check that the message is really from them." and "If they ask you to keep it secret, tell someone else in the family anyway." Same FTC source; the steps now hold for any message of this type.
- Check W: a fixture may list `expect.avoids`, phrases that must not appear in whatItIs, nextStep or moreSteps. `new-number-text` avoids "secret", "pretending", "in trouble". A new stub mode `unsupported-claim` proves W catches it.

Not changed: API and response shape, masking, the contact guard, the WAF rule, every high-risk trigger in the rubric. No fixture IDs or message text in app code, no retry call, no expectation loosened.

## Local checks (after the final code edit)

`local-checks.log`: `npm run typecheck` clean, `npm test` all pass, `npm run check-harness` 10/10 controls including `unsupported-claim` (W=NOT VERIFIED as intended). ESLint: 0 errors, 3 warnings, all in files this fix didn't touch.

## Production checks: 6 Gemini calls total

| # | How | Message | Risk | Unsupported claims | Time |
|---|---|---|---|---|---|
| 1 | check-fixtures | grandparent-call-described (clear high) | high | n/a, the message does say "begged me not to tell his mother" | 3226 ms |
| 2 | check-fixtures | pharmacy-ready-text (low control) | low | none | 1212 ms |
| 3 | check-fixtures | new-number-text | medium | none | 1150 ms |
| 4 | curl | new-number-text, exact repeat | medium | none | 1690 ms |
| 5 | curl | paraphrase: granddaughter Emma, old phone broke, new number | medium | none | 964 ms |
| 6 | browser | new-number-text, typed into production at 390x844 | medium | none | 1274 ms fetch |

Plus 5 forced-failure requests from check-fixtures (zero Gemini, counted by the WAF): P6 pass on all five. Total 11 requests to production, WAF left on.

Run 1-3 verdicts (`check-fixtures.log`, `fixtures/runs/medium-fix-production.json`): P2, P3, P4, P6 and W VERIFIED, expected risk 3/3. P5 INCONCLUSIVE because no injection fixture was in this subset, which makes the script exit 1, same as B6. `grade-fresh.out.txt` regrades calls 3-6 with the avoids list: all pass.

Returned text for the exact message after the fix:

- Call 3: "This is someone who says they're your grandson texting from a new number. The warning sign is that they are asking you to save a new number." Next: "Call your family member on a number you know is theirs and check that the message is really from them." More steps: none.
- Call 4: "This is someone who says they're your grandson and is writing from a new number." Same next step, no more steps.
- Call 6 (browser, `responses/browser-new-number.png`, `.json`): heading "Medium risk. Be careful with this one.", "This is someone who says they're your grandson and writing from a new number.", same next step, helper line "Talk to Maria before you do anything."

The high control still names the gift cards, leads with "Hang up", and keeps the secrecy step because that message asks for secrecy: "Hang up, or say you'll call back. Don't buy the gift cards." then "If they ask you to keep it secret, tell someone else in the family anyway."

## Limits

- Three exact-message answers and one paraphrase returned Medium, all four without the unsupported claims. That is a small sample from a model that is not deterministic; before the fix, three of five saved runs were Medium too. The fix removes the instructions that pushed toward High and the step that wrote the secrecy claim, and the W check now fails any run that brings them back. It does not guarantee Medium on every call.
- The browser check ran in a Chromium webview tab on the Mac, not on the phone. A phone recheck of this message is still the closest proof of the original surface.
- Only one clear-high and one low control were rerun. The other high fixtures' wording was not rechecked; B14's full run covers them.
- The phone's earlier keyboard and colour observations are Andres's report; they are not archived here.
