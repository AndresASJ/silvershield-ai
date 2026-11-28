import { z } from "zod";

// The contract between the page, /api/guidance, and scripts/check-fixtures.ts.
// Kept free of Next.js imports so the scripts can run it under plain Node.

export const Risk = z.enum(["high", "medium", "low"]);
export type Risk = z.infer<typeof Risk>;

export const ScamType = z.enum([
  "phishing",
  "delivery",
  "tech_support",
  "refund_renewal",
  "family_emergency",
  "government_impostor",
  "romance",
  "prize_lottery",
  "investment",
  "other_scam",
  "not_a_scam",
]);
export type ScamType = z.infer<typeof ScamType>;

// D1: the trusted person's first name. The server writes it into the helper line without
// the model guard, so the pattern itself keeps digits, periods and markup out. The curly
// apostrophe is what phone keyboards type for "O'Neil".
const HELPER_NAME = /^[\p{L}\p{M}][\p{L}\p{M}'’ -]*$/u;
export const HELPER_NAME_ERROR = "Use just a first name, like Maria.";

export const Onboarding = z.object({
  // A blank name is the same as skipping the question.
  helperName: z
    .string()
    .trim()
    .max(40, HELPER_NAME_ERROR)
    .refine((name) => name === "" || HELPER_NAME.test(name), HELPER_NAME_ERROR)
    .transform((name) => name || undefined)
    .optional(),
});
export type Onboarding = z.infer<typeof Onboarding>;

export const GuidanceRequest = z.object({
  onboarding: Onboarding,
  message: z.string().trim().min(1).max(5000),
});
export type GuidanceRequest = z.infer<typeof GuidanceRequest>;

// What Gemini must return, and nothing else. The length caps keep the first action on a phone screen.
export const AiAnswer = z.object({
  risk: Risk,
  scamType: ScamType,
  whatItIs: z.string().min(1).max(300),
  nextStep: z.string().min(1).max(200),
  moreSteps: z.array(z.string().min(1).max(200)).max(3),
});
export type AiAnswer = z.infer<typeof AiAnswer>;

// A vetted contact, copied by the server from docs/kb/scam-playbook.json (contactRecord in playbook.ts).
// Strict, so a response can't carry fields the playbook record doesn't have.
export const ContactKind = z.enum(["call", "forward_text", "website"]);
export type ContactKind = z.infer<typeof ContactKind>;

export const Contact = z.strictObject({
  id: z.string(),
  kind: ContactKind,
  name: z.string(),
  phone: z.string().optional(),
  url: z.string().optional(),
  hours: z.string().optional(),
  use: z.string(),
});
export type Contact = z.infer<typeof Contact>;

const advice = {
  whatItIs: AiAnswer.shape.whatItIs,
  nextStep: AiAnswer.shape.nextStep,
  moreSteps: AiAnswer.shape.moreSteps,
  // Written by the server from the trusted person's name; null when the steps already name them.
  helperLine: z.string().min(1).max(200).nullable(),
  contacts: z.array(Contact).max(2),
};
const Advice = z.object(advice);
export type Advice = z.infer<typeof Advice>;

// "region": the request came from where the free Gemini tier may not be offered (D4, gate added in B5).
export const FallbackReason = z.enum(["timeout", "rate_limited", "ai_error", "bad_output", "region"]);
export type FallbackReason = z.infer<typeof FallbackReason>;

// A fallback makes no risk claim: nothing was assessed. Strict, so it can't carry a risk field.
export const GuidanceResponse = z.discriminatedUnion("source", [
  z.strictObject({ source: z.literal("ai"), risk: Risk, scamType: ScamType, ...advice }),
  z.strictObject({ source: z.literal("fallback"), reason: FallbackReason, ...advice }),
]);
export type GuidanceResponse = z.infer<typeof GuidanceResponse>;

// Test hook for predicate P6: makes this one request take the fallback path
// as if Gemini had failed this way. It only degrades the caller's own answer.
export const TEST_FAILURE_HEADER = "x-second-look-test-failure";
