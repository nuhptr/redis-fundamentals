import type { IAtomicCounter, IExpirableStore } from "@models/cache.model";
import type { RateLimitDecision } from "@models/user.model";

/**
 * Narrow store contract required by {@link RateLimiterService} (ISP).
 */
export type RateLimiterStore = IAtomicCounter & IExpirableStore;

/**
 * Fixed-window rate limiter built on Redis atomic `INCR` and `EXPIRE`.
 *
 * Demonstrates how atomic Redis counters prevent race conditions under
 * high-concurrency parallel traffic.
 */
export class RateLimiterService {
   /**
    * @param store - Segregated atomic counter & expiration store dependency (DIP).
    * @param maxRequests - Maximum allowed requests per window.
    * @param windowSeconds - Duration of each rate-limit window in seconds.
    */
   constructor(
      private readonly store: RateLimiterStore,
      private readonly maxRequests = 5,
      private readonly windowSeconds = 60,
   ) {}

   /**
    * Consumes one request token for the given client and evaluates whether
    * the request is permitted within the current window.
    *
    * @param clientId - Unique caller identifier (e.g. IP address or API key).
    * @returns Structured {@link RateLimitDecision}.
    */
   async consume(clientId: string): Promise<RateLimitDecision> {
      const key = `rate_limit:${clientId}`;
      const currentCount = await this.store.incr(key);

      if (currentCount === 1) {
         await this.store.expire(key, this.windowSeconds);
      }

      const ttl = await this.store.ttl(key);
      const resetInSeconds = ttl >= 0 ? ttl : this.windowSeconds;
      const allowed = currentCount <= this.maxRequests;

      return {
         clientId,
         allowed,
         currentCount,
         limit: this.maxRequests,
         remaining: Math.max(0, this.maxRequests - currentCount),
         resetInSeconds,
      };
   }
}
