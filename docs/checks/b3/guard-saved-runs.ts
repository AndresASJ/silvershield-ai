// B3 saved-evidence check, no Gemini calls: applies guardAnswer to every AI answer in the four
// saved runs contact-spike.mjs read, and counts answers the guard would change or turn into a fallback.
//
//   node --conditions=react-server docs/checks/b3/guard-saved-runs.ts

import { readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { guardAnswer } from "../../../src/lib/get-guidance.ts";
import { AiAnswer } from "../../../src/lib/guidance.ts";

const RUNS = ["u3-production-lookup", "u3-C-lookup-onecall-run1", "u3-C-lookup-onecall-run2", "u3-wording-production"];

let answers = 0;
let changed = 0;
let fallbacks = 0;
for (const run of RUNS) {
  const { rows } = JSON.parse(await readFile(new URL(`../../../fixtures/runs/${run}.json`, import.meta.url), "utf8"));
  for (const row of rows) {
    const body = row.reply?.body;
    if (body?.source !== "ai") continue;
    answers++;
    const answer = AiAnswer.parse({ risk: body.risk, scamType: body.scamType, whatItIs: body.whatItIs, nextStep: body.nextStep, moreSteps: body.moreSteps });
    const { response, flagged } = guardAnswer(answer, "Maria");
    const kept = response.source === "ai" && isDeepStrictEqual([response.whatItIs, response.nextStep, response.moreSteps], [answer.whatItIs, answer.nextStep, answer.moreSteps]);
    if (response.source === "fallback") fallbacks++;
    if (!kept) {
      changed++;
      console.log(`changed ${run}/${row.id}: ${flagged.join(", ")}`);
    }
  }
}
console.log(`saved AI answers ${answers}; changed ${changed}; fallbacks ${fallbacks}`);
process.exit(changed || fallbacks ? 1 : 0);
