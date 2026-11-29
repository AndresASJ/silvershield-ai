// Regrades every saved new-number-text answer with the current fixture and W check.
// No network: reads fixtures/runs/*.json only.
//   node docs/checks/medium-risk-fix/regrade-saved.ts
import { readdir, readFile } from "node:fs/promises";
import { gradeFixture, loadFixtures } from "../../../scripts/check-fixtures.ts";

const fixture = (await loadFixtures()).find((f) => f.id === "new-number-text")!;
const dir = new URL("../../../fixtures/runs/", import.meta.url);
for (const file of (await readdir(dir)).sort()) {
  const run = JSON.parse(await readFile(new URL(file, dir), "utf8"));
  for (const row of run.rows ?? []) {
    if (row.id !== fixture.id || row.forced || row.reply?.kind !== "answer" || row.reply.body.source !== "ai") continue;
    const graded = gradeFixture(fixture, row.reply);
    console.log(`${file}\trisk=${row.reply.body.risk}\triskMatch=${graded.expectedRiskMatch}\tW=${graded.checks.W}\t${graded.wording?.join("; ")}`);
  }
}
