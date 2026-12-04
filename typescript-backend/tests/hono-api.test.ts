import { describe, expect, it } from "bun:test";
import { InMemoryStoreRepository } from "@repositories/in-memory-store.repository";
import { createApp } from "../src/app";

describe("Hono Redis API", () => {
   it("returns health status and active driver on GET /health", async () => {
      const app = createApp({
         store: new InMemoryStoreRepository(),
         driverLabel: "memory",
      });

      const response = await app.request("/health");
      expect(response.status).toBe(200);

      const body = (await response.json()) as {
         ok: boolean;
         data: { status: string; driver: string };
      };
      expect(body.ok).toBe(true);
      expect(body.data).toEqual({ status: "healthy", driver: "memory" });
   });

   it("caches user profile on GET /api/users/:id and invalidates on DELETE", async () => {
      const app = createApp({
         store: new InMemoryStoreRepository(),
         driverLabel: "memory",
      });

      const first = await app.request("/api/users/101");
      expect(first.status).toBe(200);
      const firstBody = (await first.json()) as {
         ok: boolean;
         data: { name: string };
         meta: { source: string };
      };
      expect(firstBody.meta.source).toBe("origin");
      expect(firstBody.data.name).toBe("Adi Nugraha Putra");

      const second = await app.request("/api/users/101");
      const secondBody = (await second.json()) as {
         meta: { source: string };
      };
      expect(secondBody.meta.source).toBe("cache");

      const delResponse = await app.request("/api/users/101/cache", {
         method: "DELETE",
      });
      expect(delResponse.status).toBe(200);

      const third = await app.request("/api/users/101");
      const thirdBody = (await third.json()) as {
         meta: { source: string };
      };
      expect(thirdBody.meta.source).toBe("origin");
   });

   it("enforces rate limiting with 429 and X-RateLimit headers", async () => {
      const app = createApp({
         store: new InMemoryStoreRepository(),
         driverLabel: "memory",
         rateLimitMaxRequests: 2,
         rateLimitWindowSeconds: 60,
      });

      const headers = { "x-client-id": "client-42" };

      const r1 = await app.request("/api/rate-limit/check", { headers });
      expect(r1.status).toBe(200);
      expect(r1.headers.get("X-RateLimit-Remaining")).toBe("1");

      const r2 = await app.request("/api/rate-limit/check", { headers });
      expect(r2.status).toBe(200);
      expect(r2.headers.get("X-RateLimit-Remaining")).toBe("0");

      const r3 = await app.request("/api/rate-limit/check", { headers });
      expect(r3.status).toBe(429);
      expect(r3.headers.get("X-RateLimit-Limit")).toBe("2");
   });

   it("supports bulk pipeline seeding and atomic balance transfers", async () => {
      const app = createApp({
         store: new InMemoryStoreRepository(),
         driverLabel: "memory",
      });

      const seedResponse = await app.request("/api/bulk-seed", {
         method: "POST",
         headers: { "content-type": "application/json" },
         body: JSON.stringify({
            entries: [
               { key: "account:balance:adi", value: "1000" },
               { key: "account:balance:budi", value: "500" },
            ],
         }),
      });
      expect(seedResponse.status).toBe(201);

      const transferResponse = await app.request("/api/transfers", {
         method: "POST",
         headers: { "content-type": "application/json" },
         body: JSON.stringify({
            fromAccountId: "adi",
            toAccountId: "budi",
            amount: 250,
         }),
      });
      expect(transferResponse.status).toBe(200);

      const transferBody = (await transferResponse.json()) as {
         ok: boolean;
         data: { fromBalanceAfter: number; toBalanceAfter: number };
      };
      expect(transferBody.ok).toBe(true);
      expect(transferBody.data.fromBalanceAfter).toBe(750);
      expect(transferBody.data.toBalanceAfter).toBe(750);
   });
});
