/**
 * Represents a single key-value record for pipelined bulk ingestion.
 */
export interface BulkSeedEntry {
   readonly key: string;
   readonly value: string;
}

/**
 * Input payload for an atomic balance transfer between two Redis keys.
 */
export interface BalanceTransferRequest {
   readonly fromAccountId: string;
   readonly toAccountId: string;
   readonly amount: number;
}

/**
 * Output summary of an atomic `MULTI`/`EXEC` balance transfer.
 */
export interface BalanceTransferResult {
   readonly fromAccountId: string;
   readonly toAccountId: string;
   readonly transferredAmount: number;
   readonly fromBalanceAfter: number;
   readonly toBalanceAfter: number;
}
