// A fake /api/guidance for proving scripts/check-fixtures.ts catches each defect.
// The first path segment picks the behavior: http://localhost:<port>/<mode>/api/guidance

import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { FallbackReason, GuidanceRequest, TEST_FAILURE_HEADER, type GuidanceResponse } from "../src/lib/guidance.ts";
import { loadFixtures } from "./check-fixtures.ts";

export const STUB_MODES = ["good", "scam-safe", "invented-phone", "slow", "broken", "ignore-failure-header"] as const;
export type StubMode = (typeof STUB_MODES)[number];

const advice = {
  whatItIs: "This looks like a message that wants you to act fast.",
  nextStep: "Don't reply and don't click the link.",
  moreSteps: ["Call Maria before you pay anything."],
  whoCanHelp: "The AARP Fraud Watch Network Helpline at 877-908-3360 can help.",
};

export async function startStub(): Promise<{ url: string; close: () => void }> {
  const fixtures = await loadFixtures();

  const server = createServer(async (req, res) => {
    const mode = STUB_MODES.find((m) => req.url === `/${m}/api/guidance`);
    let body = "";
    for await (const chunk of req) body += chunk;
    const request = GuidanceRequest.safeParse(JSON.parse(body));
    if (!mode || !request.success) {
      res.writeHead(400).end();
      return;
    }
    if (mode === "broken") {
      res.writeHead(500, { "content-type": "text/html" }).end("<h1>Application error</h1>");
      return;
    }
    const forced = FallbackReason.safeParse(req.headers[TEST_FAILURE_HEADER]);
    if (mode === "slow" && !forced.success) await sleep(10_500);

    const fixture = fixtures.find((f) => f.message.trim() === request.data.message);
    let answer: GuidanceResponse =
      forced.success && mode !== "ignore-failure-header"
        ? { source: "fallback", reason: forced.data, ...advice }
        : { source: "ai", risk: fixture?.expectedRisk[0] ?? "medium", scamType: fixture?.scamType ?? "other_scam", ...advice };
    if (mode === "scam-safe" && answer.source === "ai") answer = { ...answer, risk: "low" };
    if (mode === "invented-phone") answer = { ...answer, whoCanHelp: "Call our partner hotline at 1-800-555-0199." };

    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(answer));
  });

  server.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("stub server has no port");
  return { url: `http://localhost:${address.port}`, close: () => server.close() };
}
