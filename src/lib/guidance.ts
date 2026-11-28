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

// Skeleton onboarding. What it really collects is decision D1 (U5).
export const Onboarding = z.object({
  firstName: z.string().trim().max(60).optional(),
  helperName: z.string().trim().max(60).optional(),
});
export type Onboarding = z.infer<typeof Onboarding>;

export const GuidanceRequest = z.object({
  onboarding: Onboarding,
  message: z.string().trim().min(1).max(5000),
});
export type GuidanceRequest = z.infer<typeof GuidanceRequest>;

const advice = {
  whatItIs: z.string().min(1).max(300),
  nextStep: z.string().min(1).max(200),
  moreSteps: z.array(z.string().min(1).max(200)).max(3),
  whoCanHelp: z.string().min(1).max(300),
};

// What Gemini must return. The length caps keep the first action on a phone screen.
export const AiAnswer = z.object({
  risk: Risk,
  scamType: ScamType,
  ...advice,
});
export type AiAnswer = z.infer<typeof AiAnswer>;

export const FallbackReason = z.enum(["timeout", "rate_limited", "ai_error", "bad_output"]);
export type FallbackReason = z.infer<typeof FallbackReason>;

// A fallback makes no risk claim: nothing was assessed.
export const GuidanceResponse = z.discriminatedUnion("source", [
  AiAnswer.extend({ source: z.literal("ai") }),
  z.object({ source: z.literal("fallback"), reason: FallbackReason, ...advice }),
]);
export type GuidanceResponse = z.infer<typeof GuidanceResponse>;

// Test hook for predicate P6: makes this one request take the fallback path
// as if Gemini had failed this way. It only degrades the caller's own answer.
export const TEST_FAILURE_HEADER = "x-second-look-test-failure";
