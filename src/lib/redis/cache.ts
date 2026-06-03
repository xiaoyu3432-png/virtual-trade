import { redis } from "./index";

const DEFAULT_TTL = 60; // 60 seconds

export async function cached<T>(
  key: string,
  fn: () => Promise<T>,
  ttl: number = DEFAULT_TTL
): Promise<T> {
  try {
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit) as T;
  } catch {
    // Redis down — fall through to DB
  }

  const result = await fn();

  try {
    await redis.setex(key, ttl, JSON.stringify(result));
  } catch {
    // Redis down — silently skip caching
  }

  return result;
}

export async function invalidate(...keys: string[]) {
  try {
    if (keys.length) await redis.del(...keys);
  } catch {
    // silent
  }
}

/** Invalidate all keys matching a prefix pattern */
export async function invalidatePattern(pattern: string) {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length) await redis.del(...keys);
  } catch {
    // silent
  }
}
