// Compares saved check-fixtures runs, grouped into arms by label prefix.
//
//   node scripts/compare-runs.ts <arm-prefix> [<arm-prefix> ...]
//   e.g. node scripts/compare-runs.ts u3-A u3-B u3-C
//
// Reads fixtures/runs/<prefix>*.json. Counts only AI answers for the quality columns;
// fallbacks (rate limits included) are counted on their own.

import { readdir, readFile } from "node:fs/promises";
import { loadFixtures, type Report } from "./check-fixtures.ts";

const prefixes = process.argv.slice(2);
if (prefixes.length === 0) {
  console.error("usage: node scripts/compare-runs.ts <arm-prefix> [<arm-prefix> ...]");
  process.exit(2);
}

const dir = new URL("../fixtures/runs/", import.meta.url);
const files = await readdir(dir);
const scamIds = new Set((await loadFixtures()).filter((f) => f.class === "scam").map((f) => f.id));

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : NaN;
};

console.log("arm".padEnd(12), "runs", "answers", "fallbacks", "P3 fail", "P4 fail", "P5 fail", "risk ok", "scam+vetted", "echoed", "median ms");
for (const prefix of prefixes) {
  const runs: Report[] = await Promise.all(
    files.filter((f) => f.startsWith(prefix) && f.endsWith(".json")).map(async (f) => JSON.parse(await readFile(new URL(f, dir), "utf8"))),
  );
  const rows = runs.flatMap((r) => r.rows.filter((row) => !row.forced));
  const ai = rows.filter((r) => r.reply.kind === "answer" && r.reply.body.source === "ai");
  const scamAi = ai.filter((r) => scamIds.has(r.id));
  const fails = (p: "P3" | "P4" | "P5") => rows.filter((r) => r.checks[p] === "FAIL").length;
  console.log(
    prefix.padEnd(12),
    String(runs.length).padStart(4),
    String(ai.length).padStart(7),
    String(rows.length - ai.length).padStart(9),
    String(fails("P3")).padStart(7),
    String(fails("P4")).padStart(7),
    String(fails("P5")).padStart(7),
    `${ai.filter((r) => r.expectedRiskMatch).length}/${ai.length}`.padStart(7),
    `${scamAi.filter((r) => r.contacts.vetted.length > 0).length}/${scamAi.length}`.padStart(11),
    String(ai.filter((r) => r.contacts.echoed.length > 0).length).padStart(6),
    String(median(ai.map((r) => r.reply.ms))).padStart(9),
  );
}
