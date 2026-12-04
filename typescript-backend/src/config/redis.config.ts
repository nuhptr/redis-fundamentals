import Redis, { type RedisOptions } from "ioredis";

/**
 * Supported backend storage drivers for the demo application.
 */
export type RedisDriver = "redis" | "memory";

/**
 * Strongly-typed Redis connection settings loaded from environment variables.
 */
export interface RedisConfig {
   readonly driver: RedisDriver;
   readonly host: string;
   readonly port: number;
   readonly db: number;
   readonly username?: string;
   readonly password?: string;
}

/**
 * Loads and validates Redis configuration from process environment variables.
 *
 * @param env - Environment dictionary (defaults to `process.env`).
 * @returns Normalized {@link RedisConfig} object.
 */
export function loadRedisConfig(
   env: Record<string, string | undefined> = process.env,
): RedisConfig {
   const driver: RedisDriver = env.REDIS_DRIVER === "memory" ? "memory" : "redis";
   const host = env.REDIS_HOST?.trim() || "127.0.0.1";
   const parsedPort = Number(env.REDIS_PORT ?? "6379");
   const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 6379;
   const parsedDb = Number(env.REDIS_DB ?? "0");
   const db = Number.isInteger(parsedDb) && parsedDb >= 0 ? parsedDb : 0;

   const config: RedisConfig = {
      driver,
      host,
      port,
      db,
      ...(env.REDIS_USERNAME ? { username: env.REDIS_USERNAME } : {}),
      ...(env.REDIS_PASSWORD ? { password: env.REDIS_PASSWORD } : {}),
   };

   return config;
}

/**
 * Creates a configured `ioredis` client instance with bounded retry strategy
 * and lazy connection enabled so startup errors can be handled explicitly.
 *
 * @param config - Validated Redis connection configuration.
 * @returns Configured `ioredis` client.
 */
export function createRedisClient(config: RedisConfig): Redis {
   const options: RedisOptions = {
      host: config.host,
      port: config.port,
      db: config.db,
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      retryStrategy(times: number): number | null {
         if (times > 3) {
            return null;
         }
         return Math.min(times * 200, 1_000);
      },
      ...(config.username ? { username: config.username } : {}),
      ...(config.password ? { password: config.password } : {}),
   };

   return new Redis(options);
}
