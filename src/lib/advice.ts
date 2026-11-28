import type { Advice, Contact, FallbackReason, Risk, ScamType } from "./guidance.ts";
import { contactRecord, playbookType } from "./playbook.ts";

// Advice the server writes without the model. Pure, so the page can use the same
// fallback when the request itself fails.

// "fallback": no risk was assessed, so the line becomes one of the fallback's steps.
export type HelperState = Risk | "fallback";

export function helperLine(state: HelperState, helperName: string | undefined): string {
  const person = helperName ?? "someone you trust";
  switch (state) {
    case "high":
    case "medium":
      return `Talk to ${person} before you do anything.`;
    case "low":
      return `If you're unsure, show it to ${person}.`;
    case "fallback":
      return `Show the message to ${person} before you do anything.`;
    default: {
      const _exhaustive: never = state;
      throw new Error(`unknown helper state ${_exhaustive}`);
    }
  }
}

// Who can help for a scam type: the first two of its vetted contacts.
export function contactsFor(type: ScamType): Contact[] {
  return playbookType(type).contacts.slice(0, 2).map(contactRecord);
}

// Safe advice that needs no AI: nobody is left without a next step (P6).
// "region" gets no US contacts and no "try again", because trying again won't help.
export function fallbackAdvice(reason: FallbackReason, helperName: string | undefined): Advice {
  const region = reason === "region";
  return {
    whatItIs: region
      ? "Second Look can't check messages sent from your country yet."
      : "We couldn't check this message just now. Until you can, treat it with care.",
    nextStep: "Don't reply, don't click any link, and don't send money or gift cards.",
    moreSteps: [
      "If it says it's from a company or an agency, contact them with a number you already trust, like the one on your card or bill.",
      helperLine("fallback", helperName),
      ...(region ? [] : ["You can try Second Look again in a few minutes."]),
    ],
    helperLine: null,
    contacts: region ? [] : [contactRecord("aarp-helpline")],
  };
}
