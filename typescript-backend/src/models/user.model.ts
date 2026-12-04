/**
 * Domain model representing a user profile stored in the primary database
 * and cached in Redis.
 */
export interface UserProfile {
   readonly id: string;
   readonly name: string;
   readonly email: string;
   readonly role: "admin" | "member";
}

/**
 * Indicates whether a value was served from Redis cache or the origin source.
 */
export type CacheSource = "cache" | "origin";

/**
 * Envelope returned by cache-aside reads with cache metadata.
 */
export interface CachedResult<T> {
   readonly data: T;
   readonly source: CacheSource;
   readonly ttlSeconds: number;
}

/**
 * Result of evaluating a fixed-window rate limit for a client identifier.
 */
export interface RateLimitDecision {
   readonly clientId: string;
   readonly allowed: boolean;
   readonly currentCount: number;
   readonly limit: number;
   readonly remaining: number;
   readonly resetInSeconds: number;
}
