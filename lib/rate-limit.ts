import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import {
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
} from "@/lib/constants";
import { getServerEnv } from "@/lib/env";

type LimitResult = {
  limit: number;
  remaining: number;
  resetAt: number;
  success: boolean;
};

const inMemoryBucket = new Map<string, number[]>();

let ratelimit: Ratelimit | null = null;

function getRatelimit() {
  const { upstashRedisRestToken, upstashRedisRestUrl } = getServerEnv();

  if (!upstashRedisRestToken || !upstashRedisRestUrl) {
    return null;
  }

  if (!ratelimit) {
    const redis = new Redis({
      token: upstashRedisRestToken,
      url: upstashRedisRestUrl,
    });

    ratelimit = new Ratelimit({
      analytics: false,
      limiter: Ratelimit.slidingWindow(RATE_LIMIT_MAX_REQUESTS, "10 m"),
      redis,
    });
  }

  return ratelimit;
}

function limitInMemory(key: string): LimitResult {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const attempts = (inMemoryBucket.get(key) || []).filter((timestamp) => timestamp > windowStart);
  attempts.push(now);
  inMemoryBucket.set(key, attempts);

  return {
    limit: RATE_LIMIT_MAX_REQUESTS,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - attempts.length),
    resetAt: now + RATE_LIMIT_WINDOW_MS,
    success: attempts.length <= RATE_LIMIT_MAX_REQUESTS,
  };
}

export async function limitRequests(key: string): Promise<LimitResult> {
  const limiter = getRatelimit();

  if (!limiter) {
    return limitInMemory(key);
  }

  try {
    const result = await limiter.limit(key);
    return {
      limit: result.limit,
      remaining: result.remaining,
      resetAt: result.reset,
      success: result.success,
    };
  } catch {
    return limitInMemory(key);
  }
}

