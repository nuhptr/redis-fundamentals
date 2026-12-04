/**
 * Narrow interface for basic string key-value operations (ISP).
 */
export interface IKeyValueStore {
   /** Retrieves a string value by key, or `null` if the key does not exist. */
   get(key: string): Promise<string | null>;

   /** Stores a string value for a key, optionally with a TTL in seconds. */
   set(key: string, value: string, ttlSeconds?: number): Promise<void>;

   /** Deletes one or more keys and returns the number of deleted keys. */
   del(...keys: string[]): Promise<number>;

   /** Returns `true` if the given key currently exists in the store. */
   exists(key: string): Promise<boolean>;
}

/**
 * Narrow interface for key expiration management (ISP).
 */
export interface IExpirableStore {
   /** Sets a time-to-live (in seconds) on an existing key. */
   expire(key: string, ttlSeconds: number): Promise<boolean>;

   /** Returns the remaining TTL in seconds (`-1` if persistent, `-2` if missing). */
   ttl(key: string): Promise<number>;
}

/**
 * Narrow interface for atomic counter operations (ISP).
 */
export interface IAtomicCounter {
   /** Atomically increments an integer key by 1 and returns the new value. */
   incr(key: string): Promise<number>;

   /** Atomically increments an integer key by a given delta and returns the new value. */
   incrBy(key: string, amount: number): Promise<number>;

   /** Atomically decrements an integer key by a given delta and returns the new value. */
   decrBy(key: string, amount: number): Promise<number>;
}

/**
 * Narrow interface for pipelined bulk operations and atomic transactions (ISP).
 */
export interface IBatchTransactionStore {
   /**
    * Sends multiple `SET` commands in a single pipeline round-trip.
    *
    * @param entries - Key-value pairs to write in bulk.
    * @returns Number of entries queued and executed.
    */
   pipelineSet(
      entries: ReadonlyArray<{ readonly key: string; readonly value: string }>,
   ): Promise<number>;

   /**
    * Executes multiple key-value mutations atomically inside a `MULTI`/`EXEC` transaction.
    *
    * @param operations - Ordered list of atomic increments/decrements.
    * @returns Resulting numeric values for each operation in order.
    */
   execAtomicAdjustments(
      operations: ReadonlyArray<{ readonly key: string; readonly delta: number }>,
   ): Promise<number[]>;
}

/**
 * Lifecycle interface for closing underlying storage connections cleanly.
 */
export interface ICloseableStore {
   /** Gracefully disconnects from the underlying storage engine. */
   close(): Promise<void>;
}

/**
 * Composite store contract combining all segregated Redis capabilities.
 * Concrete repositories implement this interface while services depend only
 * on the narrow slices they require (ISP + DIP).
 */
export interface IRedisStore
   extends
      IKeyValueStore,
      IExpirableStore,
      IAtomicCounter,
      IBatchTransactionStore,
      ICloseableStore {}
