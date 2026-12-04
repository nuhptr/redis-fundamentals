import type { IBatchTransactionStore, IKeyValueStore } from "@models/cache.model";
import type {
   BalanceTransferRequest,
   BalanceTransferResult,
   BulkSeedEntry,
} from "@models/transaction.model";

/**
 * Narrow store contract required by {@link BatchTransactionService} (ISP).
 */
export type BatchTransactionStore = IKeyValueStore & IBatchTransactionStore;

/**
 * Coordinates Redis bulk pipelining (`pipeline`) and atomic `MULTI`/`EXEC`
 * transactions for high-throughput writes and consistent balance transfers.
 */
export class BatchTransactionService {
   /**
    * @param store - Segregated key-value & batch/transaction store dependency (DIP).
    */
   constructor(private readonly store: BatchTransactionStore) {}

   /**
    * Writes a batch of key-value pairs in a single pipelined network round-trip.
    *
    * @param entries - Records to write via Redis pipeline.
    * @returns Total number of persisted records.
    */
   async seedBulk(entries: ReadonlyArray<BulkSeedEntry>): Promise<number> {
      return this.store.pipelineSet(entries);
   }

   /**
    * Performs an atomic balance transfer between two Redis account keys using
    * `MULTI`/`EXEC` (`DECRBY` on source + `INCRBY` on destination).
    *
    * @param request - Validated transfer parameters.
    * @returns Updated balances for both accounts.
    */
   async transferBalance(request: BalanceTransferRequest): Promise<BalanceTransferResult> {
      if (!Number.isInteger(request.amount) || request.amount <= 0) {
         throw new Error("Transfer amount must be a positive integer.");
      }

      if (request.fromAccountId === request.toAccountId) {
         throw new Error("Source and destination accounts must be different.");
      }

      const fromKey = `account:balance:${request.fromAccountId}`;
      const toKey = `account:balance:${request.toAccountId}`;

      const [fromBalanceAfter = 0, toBalanceAfter = 0] = await this.store.execAtomicAdjustments([
         { key: fromKey, delta: -request.amount },
         { key: toKey, delta: request.amount },
      ]);

      return {
         fromAccountId: request.fromAccountId,
         toAccountId: request.toAccountId,
         transferredAmount: request.amount,
         fromBalanceAfter,
         toBalanceAfter,
      };
   }
}
