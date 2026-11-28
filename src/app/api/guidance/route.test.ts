import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { GuidanceResponse } from "../../../lib/guidance.ts";
import { POST } from "./route.ts";

// No key, so the provider path fails at once with ai_error and nothing leaves the machine.
// A region reply therefore shows the gate ran before any provider call, and the US reply
// shows the header is read and an allowed country reaches the provider path.
describe("POST /api/guidance: the region gate", () => {
  before(() => {
    delete process.env.GEMINI_API_KEY;
  });

  for (const [country, reason] of [
    ["DE", "region"],
    ["US", "ai_error"],
  ] as const) {
    test(`${country} gets reason ${reason}`, async (t) => {
      t.mock.method(console, "error", () => {});
      const response = await POST(
        new Request("http://localhost/api/guidance", {
          method: "POST",
          headers: { "content-type": "application/json", "x-vercel-ip-country": country },
          body: JSON.stringify({ onboarding: {}, message: "Your package is on hold. Pay the fee at usps-redelivery-help.com" }),
        }),
      );
      assert.equal(response.status, 200);
      const body = GuidanceResponse.parse(await response.json());
      assert.equal(body.source, "fallback");
      assert.equal(body.source === "fallback" && body.reason, reason);
    });
  }
});
