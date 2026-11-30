import { hasKey, transcribe } from "@/lib/ai";

import { limited } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const MAX_BYTES = 6 * 1024 * 1024;

export async function POST(req: Request) {
  if (!hasKey()) return Response.json({ error: "key_not_set" }, { status: 503 });
  if (limited(req, "stt", 60)) return Response.json({ error: "rate_limited" }, { status: 429 });
  try {
    const form = await req.formData();
    const file = form.get("audio");
    if (!(file instanceof Blob) || file.size === 0) return Response.json({ error: "no_audio" }, { status: 400 });
    if (file.size > MAX_BYTES) return Response.json({ error: "too_long" }, { status: 413 });
    const t = file.type;
    const ext = t.includes("mp4") || t.includes("m4a") || t.includes("aac") ? "mp4" : t.includes("ogg") ? "ogg" : t.includes("mpeg") || t.includes("mp3") ? "mp3" : t.includes("wav") ? "wav" : "webm";
    const lang = String(form.get("lang") ?? "hi");
    const text = await transcribe(file, `visit.${ext}`, lang);
    // Audio is not stored anywhere. Only the text goes back.
    return Response.json({ text });
  } catch {
    return Response.json({ error: "transcribe_failed" }, { status: 502 });
  }
}
