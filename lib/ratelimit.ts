import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Result = { success: boolean };
type Limiter = { limit: (key: string) => Promise<Result> };

const hasUpstash = Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
const redis = hasUpstash ? Redis.fromEnv() : null;

/** In-memory sliding window. Dev fallback only: not shared across instances. */
function memoryLimiter(max: number, windowMs: number): Limiter {
  const hits = new Map<string, number[]>();
  return {
    async limit(key) {
      const now = Date.now();
      const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      list.push(now);
      hits.set(key, list);
      return { success: list.length <= max };
    },
  };
}

function make(prefix: string, max: number, window: `${number} ${"s" | "m" | "h" | "d"}`, windowMs: number): Limiter {
  if (redis) return new Ratelimit({ redis, prefix: `arbynex:${prefix}`, limiter: Ratelimit.slidingWindow(max, window) });
  if (process.env.NODE_ENV === "production") {
    // No Upstash in production: allow, but warn on first use so it shows up in logs.
    let warned = false;
    return {
      limit: async () => {
        if (!warned) console.warn(`[ratelimit] UPSTASH_* not set; ${prefix} limiter disabled`);
        warned = true;
        return { success: true };
      },
    };
  }
  return memoryLimiter(max, windowMs);
}

export const agentPerIp = make("agent-ip", 20, "1 h", 3_600_000);
export const agentGlobalDaily = make("agent-global", 2000, "1 d", 86_400_000);
export const demoPerIp = make("demo-ip", 40, "1 h", 3_600_000);
export const demoFetchPerIp = make("demo-fetch-ip", 6, "1 h", 3_600_000);
export const formPerIp = make("form-ip", 5, "1 h", 3_600_000);

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}
