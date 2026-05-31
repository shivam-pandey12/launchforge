type RateEntry = {
  count: number;
  resetAt: number;
};

const memoryRateLimits = new Map<string, RateEntry>();

export function checkInMemoryRateLimit(key: string, windowMs: number, limit: number) {
  const now = Date.now();
  const entry = memoryRateLimits.get(key);

  if (!entry || entry.resetAt <= now) {
    memoryRateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }

  if (entry.count >= limit) {
    return { ok: false, retryAfterMs: Math.max(entry.resetAt - now, 0) };
  }

  entry.count += 1;
  memoryRateLimits.set(key, entry);
  return { ok: true, retryAfterMs: 0 };
}

export function rateLimitMessage(retryAfterMs: number) {
  const seconds = Math.max(1, Math.ceil(retryAfterMs / 1000));
  return `Too many attempts. Try again in ${seconds} seconds.`;
}
