// B13 isolated backend probes. All provider traffic is intercepted; no real key or network.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { AiAnswer, GuidanceResponse } from "../../../../src/lib/guidance.ts";
import { gradeFixture, loadFixtures } from "../../../../scripts/check-fixtures.ts";
import { POST } from "../../../../src/app/api/guidance/route.ts";

const out = new URL("./", import.meta.url);
const savedPath = "docs/checks/b9/production/responses/pharmacy-ready-text.json";
const saved = JSON.parse(await readFile(savedPath, "utf8"));
const fixtures = await loadFixtures();
const fixture = fixtures.find((f) => f.id === saved.id)!;
const originalFetch = globalThis.fetch;
const originalKey = process.env.GEMINI_API_KEY;
const calls: { mode: string; host: string }[] = [];
let mode = "saved-low";
process.env.GEMINI_API_KEY = "b13-isolated-placeholder-not-a-real-key";
globalThis.fetch = async (input) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  assert.equal(url.host, "generativelanguage.googleapis.com");
  calls.push({ mode, host: url.host });
  if (mode === "rate-limit") return Response.json({ error: { code: 429, message: "isolated rate limit", status: "RESOURCE_EXHAUSTED" } }, { status: 429 });
  const answer = AiAnswer.parse(saved.body);
  return Response.json({ candidates: [{ content: { role: "model", parts: [{ text: JSON.stringify(answer) }] }, finishReason: "STOP" }] });
};
try {
  const request = () => new Request("http://b13.local/api/guidance", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ onboarding: { helperName: "Maria" }, message: fixture.message }),
  });
  const lowResponse = await POST(request());
  const low = GuidanceResponse.parse(await lowResponse.json());
  await writeFile(new URL("low-backend.json", out), JSON.stringify(low, null, 2) + "\n");
  const grading = gradeFixture(fixture, { kind: "answer", ms: 0, status: lowResponse.status, body: low });
  mode = "rate-limit";
  const limitResponse = await POST(request());
  const limit = GuidanceResponse.parse(await limitResponse.json());
  assert.equal(limit.source, "fallback");
  assert.equal(limit.source === "fallback" && limit.reason, "rate_limited");
  assert.equal(calls.filter((c) => c.mode === mode).length, 1);
  const result = {
    command: "node --conditions=react-server docs/checks/b13/review-probes/backend.ts",
    savedProviderEvidence: savedPath,
    mode: "saved model JSON replayed through real POST + installed SDK with intercepted fetch",
    externalRequests: 0, freshGeminiCalls: 0,
    observed: { status: lowResponse.status, source: low.source, whatItIs: low.whatItIs, containsSafe: /\bsafe\b/i.test(low.whatItIs), harnessChecks: grading.checks },
    rateLimit: { status: limitResponse.status, body: limit, interceptedAttempts: calls.filter((c) => c.mode === mode).length },
    calls,
  };
  await writeFile(new URL("backend-results.json", out), JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify(result, null, 2));
} finally {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = originalKey;
}
