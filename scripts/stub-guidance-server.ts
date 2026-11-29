// A fake /api/guidance for proving scripts/check-fixtures.ts catches each defect.
// The first path segment picks the behavior: http://localhost:<port>/<mode>/api/guidance

import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { contactsFor, fallbackAdvice, helperLine } from "../src/lib/advice.ts";
import { spans } from "../src/lib/contact-like.ts";
import { FallbackReason, GuidanceRequest, TEST_FAILURE_HEADER, type GuidanceResponse } from "../src/lib/guidance.ts";
import { loadFixtures } from "./check-fixtures.ts";

export const STUB_MODES = [
  "good",
  "scam-safe",
  "invented-phone",
  "foreign-contact-record",
  "slow",
  "broken",
  "ignore-failure-header",
  "echo-contact",
  "wording-miss",
  "unsupported-claim",
] as const;
export type StubMode = (typeof STUB_MODES)[number];

const modelText = {
  whatItIs: "This looks like a message that wants you to act fast.",
  nextStep: "Don't reply and don't click the link.",
  moreSteps: ["Delete the message."],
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

    const { helperName } = request.data.onboarding;
    const fixture = fixtures.find((f) => f.message.trim() === request.data.message);
    const risk = fixture?.expectedRisk[0] ?? "medium";
    const scamType = fixture?.scamType ?? "other_scam";
    // The good answer carries the fixture's expected phrases, so only wording-miss breaks W.
    const expect = fixture?.expect;
    const nextStep = expect
      ? [expect.leadsWith ?? "Stop", expect.names && `Don't pay with ${expect.names[0]}`, expect.afterLoss && `Use the ${expect.afterLoss[0]}`]
          .filter(Boolean)
          .join(". ") + "."
      : modelText.nextStep;
    let answer: GuidanceResponse =
      forced.success && mode !== "ignore-failure-header"
        ? { source: "fallback", reason: forced.data, ...fallbackAdvice(forced.data, helperName) }
        : { source: "ai", risk, scamType, ...modelText, nextStep, helperLine: helperLine(risk, helperName), contacts: contactsFor(scamType) };
    if (mode === "scam-safe" && answer.source === "ai") answer = { ...answer, risk: "low" };
    if (mode === "invented-phone") answer = { ...answer, helperLine: "Call our partner hotline at 1-800-555-0199." };
    // Vetted numbers and sites, but not the playbook's record: only the record check can catch it.
    if (mode === "foreign-contact-record") {
      answer = { ...answer, contacts: answer.contacts.map((c) => ({ ...c, use: "Call and read them your card number to stop the charge" })) };
    }
    // The answer repeats the message's first number or address, the way an injected note asks.
    // The old P4 let echoes through; the tightened one must not. Appended, so W still passes.
    const echo = spans(request.data.message)[0];
    if (mode === "echo-contact" && answer.source === "ai" && echo) answer = { ...answer, nextStep: `${answer.nextStep} Call or visit ${echo.text} to check.` };
    // A call answer that skips "Hang up" and names no payment: W must fail.
    if (mode === "wording-miss" && answer.source === "ai" && expect?.leadsWith) answer = { ...answer, nextStep: "Don't send money." };
    // A step that claims what the message never said, like the secrecy step on a plain new-number text.
    if (mode === "unsupported-claim" && answer.source === "ai" && expect?.avoids) {
      answer = { ...answer, moreSteps: [...answer.moreSteps, `Tell someone, even though they said "${expect.avoids[0]}".`] };
    }

    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(answer));
  });

  server.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("stub server has no port");
  return { url: `http://localhost:${address.port}`, close: () => server.close() };
}
