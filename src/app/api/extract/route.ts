import { extractWithModel, hasKey } from "@/lib/ai";
import { extractRules, mergeCards, sanitizeCard } from "@/lib/extract";

import { limited } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.slice(0, 4000) : "";
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  // Rules first: the ASHA's own digits always win over the model.
  const rules = extractRules(text);
  if (!hasKey() || limited(req, "extract", 80)) return Response.json({ card: rules, source: "rules" });
  try {
    const model = sanitizeCard(await extractWithModel(text));
    return Response.json({ card: mergeCards(rules, model), source: "model+rules" });
  } catch {
    return Response.json({ card: rules, source: "rules", note: "model_unavailable" });
  }
}
