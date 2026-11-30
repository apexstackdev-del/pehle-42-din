import { hasKey, probe } from "@/lib/ai";

export const dynamic = "force-dynamic";

// Reports whether OpenAI is usable right now (key set AND the account can
// make a call). Cached for 10 minutes so it costs almost nothing.
export async function GET() {
  if (!hasKey()) return Response.json({ ai: false, reason: "key_not_set" });
  const ok = await probe();
  return Response.json({ ai: ok, reason: ok ? "ok" : "api_unavailable" });
}
