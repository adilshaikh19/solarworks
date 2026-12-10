const hits = new Map<string, number[]>();

/**
 * In-memory sliding window: true while `key` has made fewer than `max` calls in the last `windowMs`.
 * Per server process, which is enough to blunt abuse of a public endpoint; use Redis if you run many instances.
 */
export function allow(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  hits.set(key, [...recent, now]);
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  return true;
}
