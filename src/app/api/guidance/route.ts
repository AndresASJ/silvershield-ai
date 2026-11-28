import { getGuidance } from "@/lib/get-guidance";
import { FallbackReason, GuidanceRequest, TEST_FAILURE_HEADER } from "@/lib/guidance";

export async function POST(request: Request): Promise<Response> {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = GuidanceRequest.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Send onboarding details and a message of 1 to 5,000 characters." }, { status: 400 });
  }
  const forced = FallbackReason.safeParse(request.headers.get(TEST_FAILURE_HEADER));
  return Response.json(await getGuidance(parsed.data, forced.success ? forced.data : undefined));
}
