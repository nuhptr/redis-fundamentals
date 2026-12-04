import { describe, expect, it } from "bun:test";
import type { UserProfile } from "@models/user.model";
import { InMemoryStoreRepository } from "@repositories/in-memory-store.repository";
import { BatchTransactionService } from "@services/batch-transaction.service";
import { CacheAsideService } from "@services/cache-aside.service";
import { RateLimiterService } from "@services/rate-limiter.service";

describe("CacheAsideService", () => {
   it("loads from origin on cache miss and serves subsequent reads from cache", async () => {
      let clock = 1_000_000;
      const store = new InMemoryStoreRepository(() => clock);
      const service = new CacheAsideService(store, 30);

      let originCalls = 0;
      const loader = async (): Promise<UserProfile> => {
         originCalls += 1;
         return {
            id: "1",
            name: "Adi",
            email: "adi@example.com",
            role: "admin",
         };
      };

      const first = await service.getOrLoad("user:1", loader);
      expect(first.source).toBe("origin");
      expect(originCalls).toBe(1);

      const second = await service.getOrLoad("user:1", loader);
      expect(second.source).toBe("cache");
      expect(second.data.name).toBe("Adi");
      expect(originCalls).toBe(1);

      // Advance clock past TTL to verify expiration
      clock += 31_000;
      const third = await service.getOrLoad("user:1", loader);
      expect(third.source).toBe("origin");
      expect(originCalls).toBe(2);
   });

   it("invalidates cached keys cleanly", async () => {
      const store = new InMemoryStoreRepository();
      const service = new CacheAsideService(store, 60);

      await service.getOrLoad("user:2", async () => ({ id: "2" }));
      const deleted = await service.invalidate("user:2");

      expect(deleted).toBe(1);
      expect(await store.exists("user:2")).toBe(false);
   });
});

describe("RateLimiterService", () => {
   it("allows requests up to the configured limit and blocks excess requests", async () => {
      const store = new InMemoryStoreRepository();
      const limiter = new RateLimiterService(store, 2, 60);

      const r1 = await limiter.consume("client-a");
      const r2 = await limiter.consume("client-a");
      const r3 = await limiter.consume("client-a");

      expect(r1.allowed).toBe(true);
      expect(r1.remaining).toBe(1);

      expect(r2.allowed).toBe(true);
      expect(r2.remaining).toBe(0);

      expect(r3.allowed).toBe(false);
      expect(r3.currentCount).toBe(3);
      expect(r3.remaining).toBe(0);
   });
});

describe("BatchTransactionService", () => {
   it("seeds keys in bulk via pipeline and transfers balances atomically", async () => {
      const store = new InMemoryStoreRepository();
      const service = new BatchTransactionService(store);

      const count = await service.seedBulk([
         { key: "account:balance:a", value: "1000" },
         { key: "account:balance:b", value: "200" },
      ]);
      expect(count).toBe(2);

      const result = await service.transferBalance({
         fromAccountId: "a",
         toAccountId: "b",
         amount: 350,
      });

      expect(result.fromBalanceAfter).toBe(650);
      expect(result.toBalanceAfter).toBe(550);
   });

   it("rejects invalid transfer amounts or identical accounts", async () => {
      const store = new InMemoryStoreRepository();
      const service = new BatchTransactionService(store);

      await expect(
         service.transferBalance({
            fromAccountId: "a",
            toAccountId: "b",
            amount: 0,
         }),
      ).rejects.toThrow("positive integer");

      await expect(
         service.transferBalance({
            fromAccountId: "a",
            toAccountId: "a",
            amount: 100,
         }),
      ).rejects.toThrow("must be different");
   });
});
