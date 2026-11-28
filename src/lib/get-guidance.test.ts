import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { ApiError } from "@google/genai";
import { describeError, getGuidance, guardAnswer, promptFor, regionBlocked } from "./get-guidance.ts";
import { AiAnswer, FallbackReason, GuidanceRequest, GuidanceResponse } from "./guidance.ts";
import { contactRecord } from "./playbook.ts";

const MESSAGE = "USPS: Your package is on hold. Pay the $1.99 redelivery fee at https://usps-redelivery-help.com";
const withHelper = (helperName: unknown) => GuidanceRequest.safeParse({ onboarding: { helperName }, message: MESSAGE });

describe("request: the trusted person's name", () => {
  for (const name of ["Maria 555-0100", "maria.com", "J. R.", "M".repeat(41), "<b>"]) {
    test(`rejects ${JSON.stringify(name)}`, () => {
      assert.equal(withHelper(name).success, false);
    });
  }

  // The curly apostrophe is what phone keyboards type.
  for (const name of ["María José", "O'Neil", "O’Neil", "Anne-Marie", "M".repeat(40)]) {
    test(`accepts ${JSON.stringify(name)}`, () => {
      assert.equal(withHelper(name).data?.onboarding.helperName, name);
    });
  }

  test("trims, and treats a blank name as no name", () => {
    assert.equal(withHelper("  Maria  ").data?.onboarding.helperName, "Maria");
    assert.equal(withHelper("").data?.onboarding.helperName, undefined);
    assert.equal(withHelper("   ").data?.onboarding.helperName, undefined);
    assert.equal(GuidanceRequest.safeParse({ onboarding: {}, message: MESSAGE }).data?.onboarding.helperName, undefined);
  });
});

describe("promptFor", () => {
  test("sends the message but not the trusted person's name", () => {
    const prompt = promptFor(GuidanceRequest.parse({ onboarding: { helperName: "Maria" }, message: MESSAGE }));
    assert.ok(prompt.includes(MESSAGE));
    assert.equal(prompt.includes("Maria"), false);
  });

  test("masks the numbers in the message", () => {
    const message = "Your Amazon verification code is 482913. Don't share this code with anyone. Amazon will never call you to ask for it.";
    const prompt = promptFor(GuidanceRequest.parse({ onboarding: {}, message }));
    assert.ok(prompt.includes("Your Amazon verification code is [number]."));
    assert.equal(prompt.includes("482913"), false);
  });
});

describe("describeError: what a failure log may say", () => {
  const thrown = (fn: () => unknown): unknown => {
    try {
      fn();
    } catch (error) {
      return error;
    }
    throw new Error("expected a throw");
  };
  const PRIVATE = ["482913", "Maria", "Amazon"];
  const logged = (error: unknown) => {
    const summary = describeError(error);
    const json = JSON.stringify(summary);
    for (const word of PRIVATE) assert.equal(json.includes(word), false, `${word} in ${json}`);
    return summary;
  };

  test("SyntaxError from a broken answer: class only", () => {
    const error = thrown(() => JSON.parse('{"whatItIs": Your Amazon code is 482913'));
    assert.deepEqual(logged(error), { name: "SyntaxError" });
  });

  test("ZodError: schema paths and codes, no values", () => {
    const error = thrown(() => AiAnswer.parse({ whatItIs: "Call Maria at 482913", risk: "certain" }));
    const summary = logged(error);
    assert.equal(summary.name, "ZodError");
    const paths = summary.issues?.map((i) => i.path) ?? [];
    assert.ok(paths.includes("risk") && paths.includes("scamType"), JSON.stringify(summary));
  });

  test("ApiError: class and HTTP status", () => {
    const error = new ApiError({ status: 429, message: "quota exceeded for Maria's Amazon code 482913" });
    assert.deepEqual(logged(error), { name: "ApiError", status: 429 });
  });

  test("AbortError: class only", () => {
    assert.deepEqual(logged(new DOMException("aborted at 482913", "AbortError")), { name: "AbortError" });
  });
});

describe("getGuidance with a forced failure", () => {
  const request = GuidanceRequest.parse({ onboarding: { helperName: "Maria" }, message: MESSAGE });

  for (const reason of FallbackReason.options) {
    test(`${reason}: a valid fallback with no risk`, async (t) => {
      const log = t.mock.method(console, "error", () => {});
      const response = await getGuidance(request, { forced: reason });
      assert.deepEqual(GuidanceResponse.parse(response), response);
      assert.equal(response.source, "fallback");
      assert.equal("risk" in response, false);
      assert.equal(response.source === "fallback" && response.reason, reason);
      const ids = response.contacts.map((c) => c.id);
      assert.deepEqual(ids, reason === "region" ? [] : ["aarp-helpline"]);
      assert.ok(response.moreSteps.includes("Show the message to Maria before you do anything."));
      const entry = JSON.parse(log.mock.calls[0].arguments[0]);
      assert.equal(entry.event, "guidance_fallback");
      assert.equal(entry.reason, reason);
      if (entry.error) assert.deepEqual(Object.keys(entry.error).filter((k) => !["name", "status", "issues"].includes(k)), []);
    });
  }
});

describe("regionBlocked: the EEA, Switzerland and the UK", () => {
  for (const country of ["DE", "FR", "IE", "NO", "IS", "LI", "CH", "GB", "de", "gb", "ch"]) {
    test(`${country} is blocked`, () => assert.equal(regionBlocked(country), true));
  }
  for (const country of ["US", "CA", "MX", "us", null, undefined, ""]) {
    test(`${String(country)} goes through`, () => assert.equal(regionBlocked(country), false));
  }
});

describe("guardAnswer: no unvetted contact in what Gemini wrote", () => {
  const clean: AiAnswer = {
    risk: "high",
    scamType: "phishing",
    whatItIs: "This text pretends to be your bank and asks you to sign in through a link.",
    nextStep: "Don't click the link or reply.",
    moreSteps: ["Forward the text to 7726, then delete it.", "If you gave your Social Security, card or bank account number, go to IdentityTheft.gov for the steps to take."],
  };

  test("returns a clean answer unchanged", () => {
    const { response, flagged } = guardAnswer(clean, "Maria");
    assert.deepEqual(flagged, []);
    assert.deepEqual(response, {
      source: "ai",
      ...clean,
      helperLine: "Talk to Maria before you do anything.",
      contacts: [contactRecord("spam-text-7726"), contactRecord("ftc-report")],
    });
  });

  test("drops a flagged moreSteps item and keeps the rest", () => {
    const { response, flagged } = guardAnswer({ ...clean, moreSteps: ["Call them back at 1-800-555-0148 to check.", ...clean.moreSteps] }, "Maria");
    assert.deepEqual(flagged, ["moreSteps.0"]);
    assert.equal(response.source, "ai");
    assert.deepEqual(response.moreSteps, clean.moreSteps);
  });

  test("replaces a flagged whatItIs with its risk's plain line, keeping risk and type", () => {
    for (const [risk, line] of [
      ["high", "This message has the signs of a scam."],
      ["medium", "Parts of this message are worth a second look."],
      ["low", "This looks like a normal message."],
    ] as const) {
      const { response, flagged } = guardAnswer({ ...clean, risk, whatItIs: "It asks you to sign in at chase-account-verify-alert.com." }, undefined);
      assert.deepEqual(flagged, ["whatItIs"]);
      assert.equal(response.source === "ai" && response.risk, risk);
      assert.equal(response.source === "ai" && response.scamType, "phishing");
      assert.equal(response.whatItIs, line);
      assert.equal(response.nextStep, clean.nextStep);
    }
  });

  test("turns a flagged nextStep into the bad_output fallback with no risk", () => {
    const { response, flagged } = guardAnswer({ ...clean, nextStep: "Call Chase Fraud at 1-800-555-0148 right away." }, "Maria");
    assert.deepEqual(flagged, ["nextStep"]);
    assert.deepEqual(GuidanceResponse.parse(response), response);
    assert.equal(response.source === "fallback" && response.reason, "bad_output");
    assert.equal("risk" in response, false);
    assert.equal(JSON.stringify(response).includes("555"), false);
  });
});
