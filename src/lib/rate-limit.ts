/**
 * Rate limiting utilities
 *
 * IMPORTANT: This is an in-memory implementation suitable for development.
 * For production with multiple servers, use Redis/Upstash:
 * - npm install @upstash/ratelimit @upstash/redis
 * - https://github.com/upstash/ratelimit
 */

import { NextRequest } from 'next/server';

interface RateLimitStore {
  count: number;
  resetTime: number;
}

// In-memory store (will be cleared on server restart)
const rateLimitStore = new Map<string, RateLimitStore>();

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  /**
   * Maximum number of requests allowed in the time window
   */
  maxRequests: number;

  /**
   * Time window in seconds
   */
  windowSeconds: number;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Get client IP address from request
 */
export function getClientIp(req: NextRequest): string {
  // Check various headers for the real IP (useful behind proxies)
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const cfConnectingIp = req.headers.get('cf-connecting-ip'); // Cloudflare

  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  if (realIp) {
    return realIp;
  }

  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  // Fallback to a placeholder (should not happen in production)
  return 'unknown';
}

/**
 * Check rate limit for a given identifier (usually IP address)
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const windowMs = config.windowSeconds * 1000;

  const existing = rateLimitStore.get(identifier);

  // No existing record or window expired
  if (!existing || existing.resetTime < now) {
    const resetTime = now + windowMs;
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime,
    });

    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - 1,
      reset: Math.floor(resetTime / 1000),
    };
  }

  // Increment count
  existing.count++;

  // Check if limit exceeded
  if (existing.count > config.maxRequests) {
    return {
      success: false,
      limit: config.maxRequests,
      remaining: 0,
      reset: Math.floor(existing.resetTime / 1000),
    };
  }

  return {
    success: true,
    limit: config.maxRequests,
    remaining: config.maxRequests - existing.count,
    reset: Math.floor(existing.resetTime / 1000),
  };
}

/**
 * Rate limiter middleware for API routes
 *
 * Usage:
 * ```typescript
 * export async function POST(req: NextRequest) {
 *   const rateLimitResult = await rateLimit(req, { maxRequests: 5, windowSeconds: 60 });
 *   if (!rateLimitResult.success) {
 *     return NextResponse.json(
 *       { error: 'Too many requests. Please try again later.' },
 *       {
 *         status: 429,
 *         headers: {
 *           'X-RateLimit-Limit': rateLimitResult.limit.toString(),
 *           'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
 *           'X-RateLimit-Reset': rateLimitResult.reset.toString(),
 *         }
 *       }
 *     );
 *   }
 *   // Continue with request handling...
 * }
 * ```
 */
export async function rateLimit(
  req: NextRequest,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const identifier = getClientIp(req);
  return checkRateLimit(identifier, config);
}

/**
 * Predefined rate limit configurations
 */
export const RATE_LIMITS = {
  // Authentication endpoints: 5 requests per minute
  AUTH: {
    maxRequests: 5,
    windowSeconds: 60,
  } as RateLimitConfig,

  // General API: 100 requests per minute
  API: {
    maxRequests: 100,
    windowSeconds: 60,
  } as RateLimitConfig,

  // Checkout: 10 requests per minute
  CHECKOUT: {
    maxRequests: 10,
    windowSeconds: 60,
  } as RateLimitConfig,

  // Strict (password reset, etc.): 3 requests per 15 minutes
  STRICT: {
    maxRequests: 3,
    windowSeconds: 15 * 60,
  } as RateLimitConfig,
};

/**
 * Create rate limit response headers
 */
export function createRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': result.limit.toString(),
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': result.reset.toString(),
    'Retry-After': result.success ? '0' : (result.reset - Math.floor(Date.now() / 1000)).toString(),
  };
}

/*
==============================================
PRODUCTION IMPLEMENTATION WITH UPSTASH REDIS
==============================================

For production with multiple server instances, use Upstash Redis:

1. Install dependencies:
   npm install @upstash/ratelimit @upstash/redis

2. Set up Upstash Redis at https://upstash.com

3. Add to .env:
   UPSTASH_REDIS_REST_URL=your_url
   UPSTASH_REDIS_REST_TOKEN=your_token

4. Replace this file with:

```typescript
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export const authRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  analytics: true,
  prefix: "ratelimit:auth",
});

export const apiRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, "1 m"),
  analytics: true,
  prefix: "ratelimit:api",
});

export async function rateLimit(req: NextRequest, limiter: Ratelimit) {
  const identifier = getClientIp(req);
  const { success, limit, remaining, reset } = await limiter.limit(identifier);

  return {
    success,
    limit,
    remaining,
    reset: Math.floor(reset / 1000),
  };
}
```
*/
