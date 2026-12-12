export function createRateLimiter(limit: number, windowMs = 60_000) {
  const hits = new Map<string, number[]>();
  return function limited(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [ip, stamps] of hits) {
        const last = stamps[stamps.length - 1] ?? 0;
        if (last <= now - windowMs) hits.delete(ip);
      }
    }
    return recent.length > limit;
  };
}
