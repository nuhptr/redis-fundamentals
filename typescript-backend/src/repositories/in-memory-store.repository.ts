import type { IRedisStore } from "@models/cache.model";

interface StoredRecord {
   value: string;
   expiresAtMs: number | null;
}

/**
 * In-memory implementation of {@link IRedisStore} for unit testing and offline demos.
 *
 * Fully substitutable for {@link IoRedisStoreRepository} (LSP), preserving Redis
 * semantics for TTL, atomic counters, pipelines, and `MULTI`/`EXEC` transactions.
 */
export class InMemoryStoreRepository implements IRedisStore {
   private readonly store = new Map<string, StoredRecord>();

   /**
    * @param now - Injectable clock function for deterministic expiration testing.
    */
   constructor(private readonly now: () => number = () => Date.now()) {}

   /** @inheritdoc */
   async get(key: string): Promise<string | null> {
      const record = this.getActiveRecord(key);
      return record ? record.value : null;
   }

   /** @inheritdoc */
   async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
      const expiresAtMs = ttlSeconds !== undefined ? this.now() + ttlSeconds * 1_000 : null;
      this.store.set(key, { value, expiresAtMs });
   }

   /** @inheritdoc */
   async del(...keys: string[]): Promise<number> {
      let deleted = 0;
      for (const key of keys) {
         if (this.store.delete(key)) {
            deleted += 1;
         }
      }
      return deleted;
   }

   /** @inheritdoc */
   async exists(key: string): Promise<boolean> {
      return this.getActiveRecord(key) !== null;
   }

   /** @inheritdoc */
   async expire(key: string, ttlSeconds: number): Promise<boolean> {
      const record = this.getActiveRecord(key);
      if (!record) {
         return false;
      }
      record.expiresAtMs = this.now() + ttlSeconds * 1_000;
      return true;
   }

   /** @inheritdoc */
   async ttl(key: string): Promise<number> {
      const record = this.getActiveRecord(key);
      if (!record) {
         return -2;
      }
      if (record.expiresAtMs === null) {
         return -1;
      }
      return Math.max(0, Math.ceil((record.expiresAtMs - this.now()) / 1_000));
   }

   /** @inheritdoc */
   async incr(key: string): Promise<number> {
      return this.incrBy(key, 1);
   }

   /** @inheritdoc */
   async incrBy(key: string, amount: number): Promise<number> {
      const record = this.getActiveRecord(key);
      const current = record ? Number.parseInt(record.value, 10) : 0;
      if (Number.isNaN(current)) {
         throw new Error(`Value at key "${key}" is not an integer.`);
      }

      const next = current + amount;
      this.store.set(key, {
         value: String(next),
         expiresAtMs: record ? record.expiresAtMs : null,
      });
      return next;
   }

   /** @inheritdoc */
   async decrBy(key: string, amount: number): Promise<number> {
      return this.incrBy(key, -amount);
   }

   /** @inheritdoc */
   async pipelineSet(
      entries: ReadonlyArray<{ readonly key: string; readonly value: string }>,
   ): Promise<number> {
      for (const entry of entries) {
         await this.set(entry.key, entry.value);
      }
      return entries.length;
   }

   /** @inheritdoc */
   async execAtomicAdjustments(
      operations: ReadonlyArray<{ readonly key: string; readonly delta: number }>,
   ): Promise<number[]> {
      const results: number[] = [];
      for (const operation of operations) {
         const updated = await this.incrBy(operation.key, operation.delta);
         results.push(updated);
      }
      return results;
   }

   /** @inheritdoc */
   async close(): Promise<void> {
      this.store.clear();
   }

   /**
    * Returns an active (non-expired) record and lazily evicts expired keys.
    */
   private getActiveRecord(key: string): StoredRecord | null {
      const record = this.store.get(key);
      if (!record) {
         return null;
      }
      if (record.expiresAtMs !== null && this.now() >= record.expiresAtMs) {
         this.store.delete(key);
         return null;
      }
      return record;
   }
}
