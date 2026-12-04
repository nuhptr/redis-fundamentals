import type { Context } from "hono";
import type { BulkSeedEntry, BalanceTransferRequest } from "@models/transaction.model";
import type { UserProfile } from "@models/user.model";
import type { BatchTransactionService } from "@services/batch-transaction.service";
import type { CacheAsideService } from "@services/cache-aside.service";
import type { RateLimiterService } from "@services/rate-limiter.service";
import type { IHttpResponseView } from "@views/json-response.view";

/**
 * Simulated primary database dataset used as the origin fallback for Cache-Aside demos.
 */
const ORIGIN_USERS: Readonly<Record<string, UserProfile>> = {
   "101": {
      id: "101",
      name: "Adi Nugraha Putra",
      email: "adi@example.com",
      role: "admin",
   },
   "102": {
      id: "102",
      name: "Eko Mulyadi",
      email: "eko@example.com",
      role: "member",
   },
   "103": {
      id: "103",
      name: "Budi Santoso",
      email: "budi@example.com",
      role: "member",
   },
};

/**
 * MVC Controller handling Hono HTTP requests for Redis backend use cases:
 * Cache-Aside, Atomic Rate Limiting, Bulk Pipelining, and `MULTI`/`EXEC` Transactions.
 *
 * Delegates domain logic to injected Services and response rendering to
 * {@link IHttpResponseView} (SRP + DIP).
 */
export class RedisApiController {
   /**
    * @param cacheService - Cache-aside service for string + TTL caching.
    * @param rateLimiterService - Atomic counter rate limiter service.
    * @param batchTransactionService - Pipeline & `MULTI`/`EXEC` transaction service.
    * @param view - HTTP JSON response view.
    * @param driverLabel - Active storage driver label exposed in `/health`.
    */
   constructor(
      private readonly cacheService: CacheAsideService,
      private readonly rateLimiterService: RateLimiterService,
      private readonly batchTransactionService: BatchTransactionService,
      private readonly view: IHttpResponseView,
      private readonly driverLabel: string,
   ) {}

   /**
    * `GET /health` — Reports API liveness and active Redis storage driver.
    */
   health = (c: Context): Response => {
      return this.view.ok(c, {
         status: "healthy",
         driver: this.driverLabel,
      });
   };

   /**
    * `GET /api/users/:id` — Demonstrates Cache-Aside lookup with TTL expiration.
    */
   getUserProfile = async (c: Context): Promise<Response> => {
      const id = c.req.param("id");
      if (!id) {
         return this.view.error(c, "User ID parameter is required.", 400);
      }

      const originUser = ORIGIN_USERS[id];
      if (!originUser) {
         return this.view.error(c, `User "${id}" not found.`, 404);
      }

      const result = await this.cacheService.getOrLoad(
         `user:profile:${id}`,
         async () => originUser,
         30,
      );

      return this.view.ok(c, result.data, {
         source: result.source,
         ttlSeconds: result.ttlSeconds,
      });
   };

   /**
    * `DELETE /api/users/:id/cache` — Explicitly invalidates a cached user profile.
    */
   invalidateUserCache = async (c: Context): Promise<Response> => {
      const id = c.req.param("id");
      if (!id) {
         return this.view.error(c, "User ID parameter is required.", 400);
      }

      const deleted = await this.cacheService.invalidate(`user:profile:${id}`);
      return this.view.ok(c, {
         key: `user:profile:${id}`,
         invalidated: deleted > 0,
      });
   };

   /**
    * `GET /api/rate-limit/check` — Evaluates fixed-window atomic rate limiting (`INCR` + `EXPIRE`).
    */
   checkRateLimit = async (c: Context): Promise<Response> => {
      const clientId =
         c.req.header("x-client-id")?.trim() ||
         c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
         "anonymous";

      const decision = await this.rateLimiterService.consume(clientId);
      return this.view.rateLimit(c, decision);
   };

   /**
    * `POST /api/bulk-seed` — Writes multiple key-value pairs in a single Redis pipeline.
    */
   bulkSeed = async (c: Context): Promise<Response> => {
      const body = await c.req.json<{ entries?: BulkSeedEntry[] }>().catch(() => null);
      if (!body || !Array.isArray(body.entries) || body.entries.length === 0) {
         return this.view.error(
            c,
            'Request body must include a non-empty "entries" array of { key, value }.',
            400,
         );
      }

      const validEntries = body.entries.every(
         (entry) => typeof entry.key === "string" && typeof entry.value === "string",
      );
      if (!validEntries) {
         return this.view.error(
            c,
            'Each entry in "entries" must have string "key" and "value" properties.',
            400,
         );
      }

      const seededCount = await this.batchTransactionService.seedBulk(body.entries);
      return this.view.ok(c, { seededCount }, undefined, 201);
   };

   /**
    * `POST /api/transfers` — Executes an atomic `MULTI`/`EXEC` balance transfer.
    */
   transferBalance = async (c: Context): Promise<Response> => {
      const body = await c.req.json<Partial<BalanceTransferRequest>>().catch(() => null);

      if (
         !body ||
         typeof body.fromAccountId !== "string" ||
         typeof body.toAccountId !== "string" ||
         typeof body.amount !== "number"
      ) {
         return this.view.error(
            c,
            'Request body must include "fromAccountId" (string), "toAccountId" (string), and "amount" (positive integer).',
            400,
         );
      }

      try {
         const result = await this.batchTransactionService.transferBalance({
            fromAccountId: body.fromAccountId,
            toAccountId: body.toAccountId,
            amount: body.amount,
         });

         return this.view.ok(c, result);
      } catch (error: unknown) {
         const message = error instanceof Error ? error.message : String(error);
         return this.view.error(c, message, 400);
      }
   };
}
