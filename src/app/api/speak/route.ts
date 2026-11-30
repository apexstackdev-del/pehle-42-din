import { hasKey, speak } from "@/lib/ai";

import { limited } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!hasKey()) return Response.json({ error: "key_not_set" }, { status: 503 });
  if (limited(req, "speak", 120)) return Response.json({ error: "rate_limited" }, { status: 429 });
  try {
    const { text, lang } = (await req.json()) as { text?: unknown; lang?: unknown };
    if (typeof text !== "string" || !text.trim()) return Response.json({ error: "no_text" }, { status: 400 });
    const audio = await speak(text.slice(0, 600), typeof lang === "string" ? lang : "hi");
    return new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "speak_failed" }, { status: 502 });
  }
}
