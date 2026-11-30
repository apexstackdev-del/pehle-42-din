import "server-only";

// Small in-memory limiter for the OpenAI routes on a public demo link.
// Per server instance, so it is a cost brake, not a security boundary.
const hits = new Map<string, number[]>();

export function clientKey(req: Request) {
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  return fwd.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}

/** True if this client is over `max` calls in the last `windowMs`. */
export function limited(req: Request, bucket: string, max: number, windowMs = 10 * 60_000) {
  const key = `${bucket}:${clientKey(req)}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}
