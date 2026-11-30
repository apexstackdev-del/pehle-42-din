import "server-only";

// Three bounded OpenAI calls. Every one has a timeout, and every caller has a
// fallback, so the app works with no key or when the API is down.

const KEY = () => process.env.OPENAI_API_KEY?.trim() || "";
export const hasKey = () => KEY().length > 0;

const MODEL = () => process.env.OPENAI_MODEL || "gpt-4.1-mini";
const STT = () => process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe";
const TTS = () => process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
const VOICE = () => process.env.OPENAI_TTS_VOICE || "coral";

async function withTimeout(url: string, init: RequestInit, ms: number) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

export const VOCAB =
  "ASHA newborn home visit in Hinglish. Words: taapmaan, degree, Fahrenheit, saans, minute, doodh, theek se, sust, chust, naal, sookhi, laal, mavaad, hatheli, peeli, jhatke, pasli, wazan, gram, kilo, maa, bukhar, khoon, zyada, badboo, stan, haan, nahi, pata nahi, dobara, saans gino, visit, bachche. Write all numbers as digits, e.g. 37.8, 64.";

const LANG_HINT: Record<string, { iso?: string; note: string; tts: string }> = {
  hi: { note: "Hindi or Hinglish. Write numbers as digits.", tts: "Hindi" },
  en: { iso: "en", note: "Indian English. Write numbers as digits.", tts: "Indian English" },
  ur: { iso: "ur", note: "Urdu in Urdu script. Write numbers as digits.", tts: "Urdu" },
  bn: { iso: "bn", note: "Bengali in Bengali script. Write numbers as digits.", tts: "Bengali" },
  mr: { iso: "mr", note: "Marathi in Devanagari. Write numbers as digits.", tts: "Marathi" },
};

export async function transcribe(audio: Blob, filename: string, lang = "hi"): Promise<string> {
  const h = LANG_HINT[lang] ?? LANG_HINT.hi;
  const fd = new FormData();
  fd.append("file", audio, filename);
  fd.append("model", STT());
  fd.append("prompt", `${VOCAB} Speech is ${h.note}`);
  if (h.iso) fd.append("language", h.iso);
  fd.append("response_format", "json");
  const r = await withTimeout("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY()}` },
    body: fd,
  }, 20_000);
  if (!r.ok) throw new Error(`transcribe ${r.status}`);
  const j = (await r.json()) as { text?: string };
  return (j.text ?? "").trim();
}

const CARD_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    tempC: { type: ["number", "null"], description: "Baby temperature in Celsius. Convert Fahrenheit." },
    breaths: { type: ["integer", "null"], description: "Baby breaths per minute" },
    feeding: { type: ["string", "null"], enum: ["good", "poor", "none", null] },
    activity: { type: ["string", "null"], enum: ["active", "lethargic", null] },
    cord: { type: ["string", "null"], enum: ["dry", "red", "pus", null] },
    skin: { type: ["string", "null"], enum: ["normal", "jaundice", "pustules", null] },
    convulsions: { type: ["boolean", "null"] },
    chestIndrawing: { type: ["boolean", "null"] },
    weightG: { type: ["integer", "null"], description: "Baby weight in grams" },
    motherFever: { type: ["boolean", "null"] },
    motherBleeding: { type: ["string", "null"], enum: ["normal", "heavy", null] },
    motherDischarge: { type: ["string", "null"], enum: ["normal", "foul", null] },
    motherBreast: { type: ["string", "null"], enum: ["normal", "problem", null] },
  },
  required: ["tempC", "breaths", "feeding", "activity", "cord", "skin", "convulsions", "chestIndrawing", "weightG", "motherFever", "motherBleeding", "motherDischarge", "motherBreast"],
};

export async function extractWithModel(text: string): Promise<unknown> {
  const r = await withTimeout("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL(),
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "You fill an Indian HBNC newborn home-visit card from what an ASHA worker said in Hindi, Hinglish, English, Urdu, Bengali or Marathi. Only fill a field if it was clearly said. Use null for anything not said. Never guess, never diagnose, never add advice. 'naal' is the umbilical cord. 'sust' means lethargic. 'maa' is the mother; statements after 'maa' are about the mother until the baby is mentioned again.",
        },
        { role: "user", content: text },
      ],
      response_format: { type: "json_schema", json_schema: { name: "hbnc_card", strict: true, schema: CARD_SCHEMA } },
    }),
  }, 12_000);
  if (!r.ok) throw new Error(`extract ${r.status}`);
  const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
  return JSON.parse(j.choices?.[0]?.message?.content ?? "{}");
}

export async function speak(text: string, lang = "hi"): Promise<ArrayBuffer> {
  const tts = (LANG_HINT[lang] ?? LANG_HINT.hi).tts;
  const r = await withTimeout("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: TTS(),
      voice: VOICE(),
      input: text,
      instructions: `Speak in warm, calm ${tts} like an experienced ANM helping an ASHA worker. Clear, unhurried. Read numbers slowly.`,
      response_format: "mp3",
    }),
  }, 15_000);
  if (!r.ok) throw new Error(`speak ${r.status}`);
  return r.arrayBuffer();
}

let probeCache: { ok: boolean; at: number } | null = null;

/** One tiny call to check the key works and has credit. Cached 10 min. */
export async function probe(): Promise<boolean> {
  if (probeCache && Date.now() - probeCache.at < 600_000) return probeCache.ok;
  let ok = false;
  try {
    const r = await withTimeout("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL(), max_completion_tokens: 1, messages: [{ role: "user", content: "ok" }] }),
    }, 6_000);
    ok = r.ok;
  } catch {
    ok = false;
  }
  probeCache = { ok, at: Date.now() };
  return ok;
}
