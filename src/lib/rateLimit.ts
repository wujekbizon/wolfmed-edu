import { getRedis } from './redis'

// In-memory store for development fallback
const inMemoryStore = new Map<string, { count: number; resetAt: number }>()

interface RateLimitConfig {
  interval: number // milliseconds
  maxRequests: number
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  'essay:generate': { interval: 24 * 60 * 60 * 1000, maxRequests: 15 },
  'essay:download': { interval: 60 * 60 * 1000, maxRequests: 30 },
  'essay:library': { interval: 60 * 60 * 1000, maxRequests: 60 },
  'material:prepare': { interval: 60 * 60 * 1000, maxRequests: 5 },
  'practice:write': { interval: 60 * 60 * 1000, maxRequests: 300 },
  'note:create': { interval: 60 * 60 * 1000, maxRequests: 10 },
  'note:update': { interval: 60 * 60 * 1000, maxRequests: 30 },
  'note:delete': { interval: 60 * 60 * 1000, maxRequests: 20 },

  'material:upload': { interval: 60 * 60 * 1000, maxRequests: 5 },
  'file:upload': { interval: 60 * 60 * 1000, maxRequests: 10 },

  'flashcard:create': { interval: 60 * 60 * 1000, maxRequests: 50 },
  'flashcard:update': { interval: 60 * 60 * 1000, maxRequests: 100 },
  'flashcard:delete': { interval: 60 * 60 * 1000, maxRequests: 100 },
  'flashcard:deck:create': { interval: 60 * 60 * 1000, maxRequests: 30 },
  'flashcard:deck:delete': { interval: 60 * 60 * 1000, maxRequests: 30 },

  'message:send': { interval: 60 * 60 * 1000, maxRequests: 3 },
  'email:send': { interval: 60 * 60 * 1000, maxRequests: 3 },

  'forum:post:create': { interval: 60 * 60 * 1000, maxRequests: 5 },
  'forum:post:delete': { interval: 60 * 60 * 1000, maxRequests: 10 },
  'forum:comment:create': { interval: 60 * 60 * 1000, maxRequests: 20 },
  'forum:comment:delete': { interval: 60 * 60 * 1000, maxRequests: 20 },
  'forum:seen': { interval: 60 * 60 * 1000, maxRequests: 120 },

  'blog:post:create': { interval: 60 * 60 * 1000, maxRequests: 3 },
  'blog:post:update': { interval: 60 * 60 * 1000, maxRequests: 10 },
  'blog:post:delete': { interval: 60 * 60 * 1000, maxRequests: 5 },
  'blog:like': { interval: 60 * 60 * 1000, maxRequests: 100 },

  'test:start': { interval: 60 * 60 * 1000, maxRequests: 20 },
  'test:submit': { interval: 60 * 60 * 1000, maxRequests: 20 },
  'test:practice:start': { interval: 60 * 60 * 1000, maxRequests: 20 },
  'test:practice:save': { interval: 60 * 60 * 1000, maxRequests: 600 },
  'test:practice:submit': { interval: 60 * 60 * 1000, maxRequests: 20 },
  'test:create': { interval: 60 * 60 * 1000, maxRequests: 5 },
  'test:delete': { interval: 60 * 60 * 1000, maxRequests: 10 },

  'challenge:submit': { interval: 60 * 60 * 1000, maxRequests: 30 },
  'quiz:generate': { interval: 24 * 60 * 60 * 1000, maxRequests: 20 },

  'egzamin:grade': { interval: 60 * 60 * 1000, maxRequests: 30 },
  'egzamin:generate': { interval: 24 * 60 * 60 * 1000, maxRequests: 5 },

  'diagnozy:complete': { interval: 60 * 60 * 1000, maxRequests: 60 },
  'diagnozy:exam:submit': { interval: 60 * 60 * 1000, maxRequests: 30 },

  'profile:update:username': { interval: 60 * 60 * 1000, maxRequests: 3 },
  'profile:update:motto': { interval: 60 * 60 * 1000, maxRequests: 5 },
  'profile:update:preferences': { interval: 60 * 60 * 1000, maxRequests: 20 },

  'testimonial:create': { interval: 60 * 60 * 1000, maxRequests: 2 },

  'stripe:checkout': { interval: 10 * 60 * 1000, maxRequests: 10 },
  'stripe:portal': { interval: 10 * 60 * 1000, maxRequests: 10 },
  'stripe:report': { interval: 60 * 1000, maxRequests: 10 },
  'gmail:send': { interval: 60 * 60 * 1000, maxRequests: 5 },

  'cells:update': { interval: 60 * 60 * 1000, maxRequests: 50 },
  'rag:query': { interval: 60 * 60 * 1000, maxRequests: 10 },

  'lecture:generate': { interval: 24 * 60 * 60 * 1000, maxRequests: 3 },
  'lecture:delete': { interval: 60 * 60 * 1000, maxRequests: 20 },

  'mindmap:generate': { interval: 24 * 60 * 60 * 1000, maxRequests: 10 },

  'planner:create': { interval: 60 * 60 * 1000, maxRequests: 5 },
  'planner:update': { interval: 60 * 60 * 1000, maxRequests: 30 },
  'planner:log': { interval: 60 * 60 * 1000, maxRequests: 20 },
  'kierunki:request': { interval: 60 * 60 * 1000, maxRequests: 600 },
  'panel:wolfek': { interval: 60 * 60 * 1000, maxRequests: 600 },
  'admin:wolfek': { interval: 60 * 1000, maxRequests: 120 },
  'admin:wolfek:export': { interval: 60 * 1000, maxRequests: 6 },
}

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

/**
 * Check if action is rate limited
 * Uses Redis in production, in-memory in development
 *
 * @param userId - User identifier
 * @param action - Action key (must be in RATE_LIMITS)
 * @returns Rate limit result with success/remaining/reset info
 */
export async function checkRateLimit(
  userId: string,
  action: keyof typeof RATE_LIMITS
): Promise<RateLimitResult> {
  const config = RATE_LIMITS[action]
  if (!config) {
    throw new Error(`Unknown rate limit action: ${action}`)
  }

  const key = `ratelimit:${userId}:${action}`
  const redis = getRedis()

  if (!redis) {
    // Fallback to in-memory for development
    return checkInMemoryRateLimit(key, config)
  }

  const now = Date.now()
  const windowStart = now - config.interval

  try {
    // Use Redis sorted set with timestamps as scores
    // This allows sliding window rate limiting

    const [count, blockedScore] = await redis.eval<unknown[], [number, number]>(
      `
        redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, ARGV[1])
        local count = redis.call('ZCARD', KEYS[1])
        local limit = tonumber(ARGV[5])
        if count >= limit then
          local rank = count - limit
          local slot = redis.call('ZRANGE', KEYS[1], rank, rank, 'WITHSCORES')
          return {count, tonumber(slot[2])}
        end
        redis.call('ZADD', KEYS[1], ARGV[2], ARGV[3])
        redis.call('EXPIRE', KEYS[1], ARGV[4])
        return {count, 0}
      `,
      [key],
      [
        windowStart,
        now,
        `${now}-${Math.random()}`,
        Math.ceil(config.interval / 1000),
        config.maxRequests,
      ]
    )

    const remaining = Math.max(0, config.maxRequests - count - 1)
    const resetAt = (count >= config.maxRequests ? blockedScore : now) + config.interval

    return {
      success: count < config.maxRequests,
      limit: config.maxRequests,
      remaining,
      reset: resetAt,
    }
  } catch (error) {
    console.error('Rate limit check failed:', error)
    // Fail open (allow request) rather than fail closed
    // This ensures service availability even if Redis is down
    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests,
      reset: now + config.interval,
    }
  }
}

/**
 * In-memory rate limiting for development
 * Not suitable for production (doesn't persist across server restarts)
 */
function checkInMemoryRateLimit(
  key: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now()
  const stored = inMemoryStore.get(key)

  if (!stored || now >= stored.resetAt) {
    // New window
    inMemoryStore.set(key, { count: 1, resetAt: now + config.interval })
    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - 1,
      reset: now + config.interval,
    }
  }

  const success = stored.count < config.maxRequests
  if (success) stored.count++

  return {
    success,
    limit: config.maxRequests,
    remaining: Math.max(0, config.maxRequests - stored.count),
    reset: stored.resetAt,
  }
}

/**
 * Cleanup in-memory store periodically (every minute)
 * Prevents memory leaks in development
 */
if (typeof window === 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, value] of inMemoryStore.entries()) {
      if (now > value.resetAt) {
        inMemoryStore.delete(key)
      }
    }
  }, 60000)
}
