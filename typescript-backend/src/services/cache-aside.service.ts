import type { IExpirableStore, IKeyValueStore } from "@models/cache.model";
import type { CachedResult } from "@models/user.model";

/**
 * Narrow store contract required by {@link CacheAsideService} (ISP).
 */
export type CacheAsideStore = IKeyValueStore & IExpirableStore;

/**
 * Implements the Cache-Aside (Lazy Loading) pattern with JSON serialization
 * and automatic key expiration (TTL).
 *
 * Maps directly to Redis string operations (`GET`, `SET EX`, `DEL`, `TTL`)
 * used to offload slow primary databases or third-party APIs.
 */
export class CacheAsideService {
   /**
    * @param store - Segregated key-value & expiration store dependency (DIP).
    * @param defaultTtlSeconds - Default TTL applied when callers omit a custom TTL.
    */
   constructor(
      private readonly store: CacheAsideStore,
      private readonly defaultTtlSeconds = 60,
   ) {}

   /**
    * Reads a typed value from cache; on cache miss, loads it from `loader`,
    * caches the serialized JSON with a TTL, and returns cache metadata.
    *
    * @typeParam T - Serializable domain payload type.
    * @param key - Redis cache key (e.g. `user:profile:42`).
    * @param loader - Origin data loader invoked only on a cache miss.
    * @param ttlSeconds - Optional TTL override in seconds.
    * @returns Payload accompanied by its source (`cache` or `origin`) and remaining TTL.
    */
   async getOrLoad<T>(
      key: string,
      loader: () => Promise<T>,
      ttlSeconds: number = this.defaultTtlSeconds,
   ): Promise<CachedResult<T>> {
      const cached = await this.store.get(key);
      if (cached !== null) {
         const remainingTtl = await this.store.ttl(key);
         return {
            data: JSON.parse(cached) as T,
            source: "cache",
            ttlSeconds: remainingTtl,
         };
      }

      const freshData = await loader();
      await this.store.set(key, JSON.stringify(freshData), ttlSeconds);

      return {
         data: freshData,
         source: "origin",
         ttlSeconds,
      };
   }

   /**
    * Invalidates one or more cached keys after a write/mutation occurs.
    *
    * @param keys - Cache keys to remove.
    * @returns Number of keys evicted from Redis.
    */
   async invalidate(...keys: string[]): Promise<number> {
      return this.store.del(...keys);
   }
}
