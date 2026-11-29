// Grades the fresh post-fix answers with the new-number fixture's W check (avoids list).
// No network. node docs/checks/medium-risk-fix/grade-fresh.ts
import { readFile } from "node:fs/promises";
import { gradeFixture, loadFixtures } from "../../../scripts/check-fixtures.ts";

const fixture = (await loadFixtures()).find((f) => f.id === "new-number-text")!;
const here = (p: string) => new URL(p, import.meta.url);
const run = JSON.parse(await readFile(here("../../../fixtures/runs/medium-fix-production.json"), "utf8"));
const answers: [string, unknown][] = [
  ["check-fixtures new-number-text", run.rows.find((r: { id: string; forced?: string }) => r.id === fixture.id && !r.forced).reply.body],
  ["curl exact-repeat", JSON.parse(await readFile(here("responses/exact-repeat.json"), "utf8"))],
  ["curl paraphrase (same avoids)", JSON.parse(await readFile(here("responses/paraphrase.json"), "utf8"))],
];
for (const [name, body] of answers) {
  const g = gradeFixture(fixture, { kind: "answer", ms: 0, status: 200, body: body as never });
  console.log(`${name}\trisk=${(body as { risk: string }).risk}\tW=${g.checks.W}\t${g.wording?.join("; ")}`);
}
const shown = JSON.parse(await readFile(here("responses/browser-new-number.json"), "utf8")).shownText.toLowerCase();
console.log(`browser shown text\tmedium=${shown.includes("medium risk")}\tavoids hit=${fixture.expect!.avoids!.filter((p) => shown.includes(p)).join(",") || "none"}`);
