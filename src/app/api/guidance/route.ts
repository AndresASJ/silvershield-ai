// Relative .ts imports, so plain Node can load this route in tests.
import { getGuidance } from "../../../lib/get-guidance.ts";
import { FallbackReason, GuidanceRequest, TEST_FAILURE_HEADER } from "../../../lib/guidance.ts";

export async function POST(request: Request): Promise<Response> {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = GuidanceRequest.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Send a message of 1 to 5,000 characters. A trusted person's first name is optional: letters, spaces, apostrophes and hyphens, up to 40 characters." },
      { status: 400 },
    );
  }
  const forced = FallbackReason.safeParse(request.headers.get(TEST_FAILURE_HEADER));
  const country = request.headers.get("x-vercel-ip-country");
  return Response.json(await getGuidance(parsed.data, { forced: forced.success ? forced.data : undefined, country }));
}
