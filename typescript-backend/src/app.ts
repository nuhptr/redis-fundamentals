import { Hono } from "hono";
import type { IRedisStore } from "@models/cache.model";
import { BatchTransactionService } from "@services/batch-transaction.service";
import { CacheAsideService } from "@services/cache-aside.service";
import { RateLimiterService } from "@services/rate-limiter.service";
import { RedisApiController } from "@controllers/redis-api.controller";
import { JsonResponseView } from "@views/json-response.view";

/**
 * Configuration options for building the Hono application instance.
 */
export interface CreateAppOptions {
   readonly store: IRedisStore;
   readonly driverLabel: string;
   readonly cacheTtlSeconds?: number;
   readonly rateLimitMaxRequests?: number;
   readonly rateLimitWindowSeconds?: number;
}

/**
 * Builds and wires the Hono REST API using MVC + SOLID dependency injection.
 *
 * Decoupled from `Bun.serve` so HTTP routes can be tested directly via
 * `app.request(...)` without opening a network socket.
 *
 * @param options - Store implementation and tunable service parameters.
 * @returns Configured {@link Hono} application.
 */
export function createApp(options: CreateAppOptions): Hono {
   const app = new Hono();

   const cacheService = new CacheAsideService(options.store, options.cacheTtlSeconds ?? 60);
   const rateLimiterService = new RateLimiterService(
      options.store,
      options.rateLimitMaxRequests ?? 5,
      options.rateLimitWindowSeconds ?? 60,
   );
   const batchTransactionService = new BatchTransactionService(options.store);
   const view = new JsonResponseView();

   const controller = new RedisApiController(
      cacheService,
      rateLimiterService,
      batchTransactionService,
      view,
      options.driverLabel,
   );

   app.get("/health", controller.health);
   app.get("/api/users/:id", controller.getUserProfile);
   app.delete("/api/users/:id/cache", controller.invalidateUserCache);
   app.get("/api/rate-limit/check", controller.checkRateLimit);
   app.post("/api/bulk-seed", controller.bulkSeed);
   app.post("/api/transfers", controller.transferBalance);

   app.notFound((c) => view.error(c, `Route "${c.req.path}" not found.`, 404));
   app.onError((error, c) => {
      console.error("Unhandled Hono error:", error);
      return view.error(c, "Internal server error.", 500);
   });

   return app;
}
