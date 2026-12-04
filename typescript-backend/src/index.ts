import { createRedisClient, loadRedisConfig } from "@config/redis.config";
import type { IRedisStore } from "@models/cache.model";
import { InMemoryStoreRepository } from "@repositories/in-memory-store.repository";
import { IoRedisStoreRepository } from "@repositories/ioredis-store.repository";

import { createApp } from "./app";

/**
 * Resolves the configured {@link IRedisStore} driver (`redis` or `memory`).
 */
async function createStore(): Promise<{ store: IRedisStore; label: string }> {
   const config = loadRedisConfig();

   if (config.driver === "memory") {
      return {
         store: new InMemoryStoreRepository(),
         label: "memory",
      };
   }

   const client = createRedisClient(config);
   await client.connect();

   return {
      store: new IoRedisStoreRepository(client),
      label: `redis (${config.host}:${config.port}/${config.db})`,
   };
}

/**
 * Starts the Hono HTTP server on Bun with graceful Redis connection teardown.
 */
async function startServer(): Promise<void> {
   const port = Number(process.env.PORT ?? "3000");
   const { store, label } = await createStore();

   const app = createApp({
      store,
      driverLabel: label,
   });

   const server = Bun.serve({
      port,
      fetch: app.fetch,
   });

   console.log(`Hono Redis API listening on http://localhost:${server.port}`);
   console.log(`Active store driver: ${label}`);

   const shutdown = async (signal: string): Promise<void> => {
      console.log(`\nReceived ${signal}. Closing server and Redis connection...`);
      server.stop(true);
      await store.close();
      process.exit(0);
   };

   process.on("SIGINT", () => void shutdown("SIGINT"));
   process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

startServer().catch((error: unknown) => {
   const message = error instanceof Error ? error.message : String(error);
   console.error(`Failed to start Hono Redis server: ${message}`);
   console.error("Tip: Start redis-server locally or run `bun run dev:memory` for offline mode.");
   process.exit(1);
});
