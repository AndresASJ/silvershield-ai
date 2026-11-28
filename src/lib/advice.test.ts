import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, test } from "node:test";
import { contactsFor, fallbackAdvice, helperLine } from "./advice.ts";
import { FallbackReason, ScamType, type Advice } from "./guidance.ts";

const aarp = {
  id: "aarp-helpline",
  kind: "call",
  name: "AARP Fraud Watch Network Helpline",
  phone: "877-908-3360",
  use: "Call if you think you, a relative or a friend is being targeted by a scam",
};

describe("helperLine", () => {
  for (const [name, person] of [["Maria", "Maria"], [undefined, "someone you trust"]] as const) {
    test(`names ${person}`, () => {
      assert.equal(helperLine("high", name), `Talk to ${person} before you do anything.`);
      assert.equal(helperLine("medium", name), `Talk to ${person} before you do anything.`);
      assert.equal(helperLine("low", name), `If you're unsure, show it to ${person}.`);
      assert.equal(helperLine("fallback", name), `Show the message to ${person} before you do anything.`);
    });
  }
});

const shownText = (advice: Advice) => [advice.whatItIs, advice.nextStep, ...advice.moreSteps].join("\n");

describe("fallbackAdvice", () => {
  for (const reason of FallbackReason.options) {
    test(`${reason}: makes no risk claim and keeps the safe steps`, () => {
      const advice = fallbackAdvice(reason, "Maria");
      assert.equal("risk" in advice, false);
      assert.equal(advice.nextStep, "Don't reply, don't click any link, and don't send money or gift cards.");
      assert.ok(advice.moreSteps.includes("Show the message to Maria before you do anything."));
      assert.equal(advice.helperLine, null);
    });
  }

  for (const reason of FallbackReason.options.filter((r) => r !== "region")) {
    test(`${reason}: offers the AARP helpline and trying again`, () => {
      const advice = fallbackAdvice(reason, undefined);
      assert.deepEqual(advice.contacts, [aarp]);
      assert.match(shownText(advice), /try Second Look again/);
      assert.ok(advice.moreSteps.includes("Show the message to someone you trust before you do anything."));
    });
  }

  test("region: no US contact and no try again", () => {
    const advice = fallbackAdvice("region", undefined);
    assert.deepEqual(advice.contacts, []);
    assert.doesNotMatch(shownText(advice), /again/);
    assert.equal(advice.whatItIs, "Second Look can't check messages sent from your country yet.");
  });
});

describe("contactsFor", () => {
  test("every type's contacts are its first two playbook records, without kb or source", async () => {
    const book = JSON.parse(await readFile(new URL("../../docs/kb/scam-playbook.json", import.meta.url), "utf8"));
    const records = new Map<string, Record<string, unknown>>(
      book.contacts.map(({ kb: _kb, source: _source, ...record }: Record<string, unknown>) => [record.id, record]),
    );
    for (const type of ScamType.options) {
      const ids: string[] = book.types.find((t: { id: string }) => t.id === type).contacts.slice(0, 2);
      assert.deepEqual(contactsFor(type), ids.map((id) => records.get(id)), type);
    }
  });

  test("only the AARP and DOJ helplines are phone calls", () => {
    const calls = ScamType.options.flatMap(contactsFor).concat(fallbackAdvice("timeout", undefined).contacts).filter((c) => c.kind === "call");
    assert.deepEqual([...new Set(calls.map((c) => c.id))].sort(), ["aarp-helpline", "doj-elder-fraud-hotline"]);
  });
});
