import { redis } from "@/lib/redis";

interface RateLimitOptions {
  key: string;
  limit: number;
  window: number; // seconds
}

export async function rateLimit({
  key,
  limit,
  window,
}: RateLimitOptions): Promise<{ success: boolean; remaining: number }> {
  const now = Math.floor(Date.now() / 1000);
  const windowKey = `ratelimit:${key}:${Math.floor(now / window)}`;

  try {
    const current = await redis.incr(windowKey);

    if (current === 1) {
      await redis.expire(windowKey, window);
    }

    return {
      success: current <= limit,
      remaining: Math.max(0, limit - current),
    };
  } catch {
    // If Redis is down, allow the request
    return { success: true, remaining: limit };
  }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}
