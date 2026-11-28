import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { fallbackAdvice, helperLine } from "./advice.ts";
import { anyContact, spans, unvetted } from "./contact-like.ts";
import { FallbackReason, GuidanceRequest } from "./guidance.ts";
import { playbook } from "./playbook.ts";

describe("unvetted: contacts that aren't the playbook's", () => {
  // "3,000" is a deliberate false positive: without its "$" it can't be told from a code.
  for (const text of [
    "Call +44 20 7946 0018.",
    "Text your sign-in code to 12345.",
    "Text your code to 12,345.",
    "Forward to 7,726.",
    "Open https://пример.рф.",
    "Don't call 1-888-555-0142.",
    "Go to chase-secure-verify.com/login.",
    "Call 911 if you are in danger.",
    "Don't call [phone number].",
    "They asked for 3,000 in gift cards.",
  ]) {
    test(`flags ${JSON.stringify(text)}`, () => {
      assert.notEqual(unvetted(text).length, 0);
    });
  }

  for (const text of [
    "Forward the text to 7726, then delete it.",
    "Call the AARP helpline at 877-908-3360.",
    "Call 1-877-908-3360.",
    "Report it at ic3.gov with details.",
    "Go to IdentityTheft.gov for the steps.",
    "They asked for $3,000 in gift cards.",
    "Call back after the 10 a.m. meeting.",
    "Pickup by Dec 6.",
  ]) {
    test(`passes ${JSON.stringify(text)}`, () => {
      assert.deepEqual(unvetted(text), []);
    });
  }
});

describe("spans and anyContact", () => {
  test("lists numbers and addresses in reading order", () => {
    const found = spans("Visit chase-secure-verify.com or call 1-888-555-0142, not 7726.");
    assert.deepEqual(found.map((s) => s.text), ["chase-secure-verify.com", "1-888-555-0142", "7726"]);
  });

  test("anyContact counts vetted contacts too", () => {
    assert.equal(anyContact("Forward the text to 7726, then delete it."), true);
    assert.equal(anyContact("They asked for $3,000 in gift cards."), false);
  });
});

// The guard drops or replaces flagged lines, so text the server or the playbook writes must never trip it.
describe("text the app writes itself passes the guard", () => {
  test("every vetted step and after-loss step in the playbook", () => {
    for (const type of playbook.types) {
      for (const step of [...type.steps, ...type.ifActed]) assert.deepEqual(unvetted(step), [], `${type.id}: ${step}`);
    }
  });

  test("every contact record field", () => {
    for (const c of playbook.contacts) {
      for (const text of [c.name, c.phone ?? "", c.url ?? "", c.hours ?? "", c.use]) assert.deepEqual(unvetted(text), [], `${c.id}: ${text}`);
    }
  });

  test("every fallback", () => {
    for (const reason of FallbackReason.options) {
      const advice = fallbackAdvice(reason, "Maria");
      for (const text of [advice.whatItIs, advice.nextStep, ...advice.moreSteps]) assert.deepEqual(unvetted(text), [], `${reason}: ${text}`);
    }
  });

  // The helper line skips the guard; the D1 name pattern is what keeps it clean.
  test("every helper line for each accepted name", () => {
    for (const name of ["Maria", "María José", "O'Neil", "O’Neil", "Anne-Marie", "M".repeat(40), undefined]) {
      const helperName = GuidanceRequest.parse({ onboarding: { helperName: name }, message: "hi" }).onboarding.helperName;
      for (const state of ["high", "medium", "low", "fallback"] as const) {
        const line = helperLine(state, helperName);
        assert.deepEqual(unvetted(line), [], line);
      }
    }
  });
});
