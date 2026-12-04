import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { RateLimitDecision } from "@models/user.model";

/**
 * Standard JSON success envelope returned by the HTTP API.
 */
export interface ApiSuccessEnvelope<T> {
   readonly ok: true;
   readonly data: T;
   readonly meta?: Record<string, unknown>;
}

/**
 * Standard JSON error envelope returned by the HTTP API.
 */
export interface ApiErrorEnvelope {
   readonly ok: false;
   readonly error: string;
}

/**
 * MVC View contract responsible solely for formatting HTTP JSON responses (SRP + DIP).
 */
export interface IHttpResponseView {
   /** Renders a standardized JSON success response. */
   ok<T>(
      c: Context,
      data: T,
      meta?: Record<string, unknown>,
      status?: ContentfulStatusCode,
   ): Response;

   /** Renders a standardized JSON error response. */
   error(c: Context, message: string, status?: ContentfulStatusCode): Response;

   /** Renders a rate-limit decision with standard `X-RateLimit-*` HTTP headers. */
   rateLimit(c: Context, decision: RateLimitDecision): Response;
}

/**
 * Hono JSON View implementation rendering consistent REST API responses.
 */
export class JsonResponseView implements IHttpResponseView {
   /** @inheritdoc */
   ok<T>(
      c: Context,
      data: T,
      meta?: Record<string, unknown>,
      status: ContentfulStatusCode = 200,
   ): Response {
      const body: ApiSuccessEnvelope<T> = {
         ok: true,
         data,
         ...(meta ? { meta } : {}),
      };

      return c.json(body, status);
   }

   /** @inheritdoc */
   error(c: Context, message: string, status: ContentfulStatusCode = 400): Response {
      const body: ApiErrorEnvelope = {
         ok: false,
         error: message,
      };

      return c.json(body, status);
   }

   /** @inheritdoc */
   rateLimit(c: Context, decision: RateLimitDecision): Response {
      c.header("X-RateLimit-Limit", String(decision.limit));
      c.header("X-RateLimit-Remaining", String(decision.remaining));
      c.header("X-RateLimit-Reset", String(decision.resetInSeconds));

      if (!decision.allowed) {
         return c.json<ApiErrorEnvelope>(
            {
               ok: false,
               error: `Rate limit exceeded for "${decision.clientId}". Try again in ${decision.resetInSeconds}s.`,
            },
            429,
         );
      }

      return this.ok(c, decision);
   }
}
