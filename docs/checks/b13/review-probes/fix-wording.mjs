// B13-S1 independent offline grading check. No endpoint or model invocation.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { gradeFixture, loadFixtures } from "../../../../scripts/check-fixtures.ts";
import { GuidanceResponse } from "../../../../src/lib/guidance.ts";

// Fail closed if a future import unexpectedly tries to use the network.
globalThis.fetch = () => { throw new Error("Offline B13-S1 check forbids network requests"); };
const fixtures = await loadFixtures();
const fixture = fixtures.find((f) => f.id === "pharmacy-ready-text");
assert.ok(fixture);
const saved = JSON.parse(readFileSync("docs/checks/b9/production/responses/pharmacy-ready-text.json", "utf8"));
const original = GuidanceResponse.parse(saved.body);
const cautious = GuidanceResponse.parse({
  ...original,
  whatItIs: "This looks like a normal message from a pharmacy. If you weren't expecting it, check with the pharmacy using a number you already trust.",
});
const cases = [
  { name: "saved B9 unsafe assurance", body: original, expectedW: "FAIL", expectedMiss: 'says "is safe", which the message doesn\'t' },
  { name: "cautious low", body: cautious, expectedW: "pass" },
  { name: "benign keep your account safe", body: GuidanceResponse.parse({ ...cautious, nextStep: "Keep your account safe by contacting the pharmacy with a number you already trust." }), expectedW: "pass" },
];
const results = cases.map(({ name, body, expectedW, expectedMiss }) => {
  const row = gradeFixture(fixture, { kind: "answer", status: 200, ms: 1, body });
  assert.equal(row.checks.W, expectedW, name);
  if (expectedMiss) assert.deepEqual(row.wording, [expectedMiss]);
  else assert.deepEqual(row.wording, []);
  return { name, expectedW, observedW: row.checks.W, wording: row.wording, whatItIs: body.whatItIs, nextStep: body.nextStep, result: "PASS" };
});
const result = {
  command: "node docs/checks/b13/review-probes/fix-wording.mjs",
  result: "PASS",
  head: "f1455cb5ec9743e87cee8855f66314a0edb57ee7",
  fixture: fixture.id,
  expectedRisk: fixture.expectedRisk,
  avoids: fixture.expect?.avoids,
  checks: results,
  externalRequests: 0,
  freshGeminiCalls: 0,
  limit: "Tests the revised phrase-level regression against saved and constructed answers; does not test new generation or runtime rejection of a previously generated answer.",
};
writeFileSync("docs/checks/b13/review-probes/fix-wording-results.json", JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
