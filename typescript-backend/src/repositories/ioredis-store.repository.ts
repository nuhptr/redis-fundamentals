import type Redis from "ioredis";
import type { IRedisStore } from "@models/cache.model";

/**
 * Concrete {@link IRedisStore} implementation backed by `ioredis`.
 *
 * Follows DIP and LSP by encapsulating `ioredis`-specific APIs behind
 * framework-agnostic repository interfaces.
 */
export class IoRedisStoreRepository implements IRedisStore {
   /**
    * @param client - Preconfigured `ioredis` client instance.
    */
   constructor(private readonly client: Redis) {}

   /** @inheritdoc */
   async get(key: string): Promise<string | null> {
      return this.client.get(key);
   }

   /** @inheritdoc */
   async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
      if (ttlSeconds !== undefined) {
         await this.client.set(key, value, "EX", ttlSeconds);
         return;
      }
      await this.client.set(key, value);
   }

   /** @inheritdoc */
   async del(...keys: string[]): Promise<number> {
      if (keys.length === 0) {
         return 0;
      }
      return this.client.del(...keys);
   }

   /** @inheritdoc */
   async exists(key: string): Promise<boolean> {
      const count = await this.client.exists(key);
      return count === 1;
   }

   /** @inheritdoc */
   async expire(key: string, ttlSeconds: number): Promise<boolean> {
      const updated = await this.client.expire(key, ttlSeconds);
      return updated === 1;
   }

   /** @inheritdoc */
   async ttl(key: string): Promise<number> {
      return this.client.ttl(key);
   }

   /** @inheritdoc */
   async incr(key: string): Promise<number> {
      return this.client.incr(key);
   }

   /** @inheritdoc */
   async incrBy(key: string, amount: number): Promise<number> {
      return this.client.incrby(key, amount);
   }

   /** @inheritdoc */
   async decrBy(key: string, amount: number): Promise<number> {
      return this.client.decrby(key, amount);
   }

   /** @inheritdoc */
   async pipelineSet(
      entries: ReadonlyArray<{ readonly key: string; readonly value: string }>,
   ): Promise<number> {
      if (entries.length === 0) {
         return 0;
      }

      const pipeline = this.client.pipeline();
      for (const entry of entries) {
         pipeline.set(entry.key, entry.value);
      }

      const results = await pipeline.exec();
      if (!results) {
         throw new Error("Redis pipeline execution returned null.");
      }

      for (const [error] of results) {
         if (error) {
            throw error;
         }
      }

      return results.length;
   }

   /** @inheritdoc */
   async execAtomicAdjustments(
      operations: ReadonlyArray<{ readonly key: string; readonly delta: number }>,
   ): Promise<number[]> {
      const transaction = this.client.multi();

      for (const operation of operations) {
         if (operation.delta >= 0) {
            transaction.incrby(operation.key, operation.delta);
         } else {
            transaction.decrby(operation.key, Math.abs(operation.delta));
         }
      }

      const results = await transaction.exec();
      if (!results) {
         throw new Error("Redis transaction was aborted before execution.");
      }

      return results.map(([error, value]) => {
         if (error) {
            throw error;
         }
         return Number(value);
      });
   }

   /** @inheritdoc */
   async close(): Promise<void> {
      await this.client.quit();
   }
}
