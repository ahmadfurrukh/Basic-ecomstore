// Public entry point of @commerce/sdk.
// `generated/` is produced from the API's OpenAPI document — never edit it by hand.
export * from "./generated";
export { client } from "./generated/client.gen";

import { createClient, type Client } from "./generated/client";
import { client } from "./generated/client.gen";

export type { Client } from "./generated/client";

export type ClientMode = "admin" | "storefront";

let csrfToken: string | null = null;
let csrfInterceptorInstalled = false;
let storeKey = "";
let storeKeyInterceptorInstalled = false;

/**
 * Point the shared client at an API base URL.
 * - "admin": the dashboard; sends the staff session cookie (same parent domain, see ADR-002) and the
 *   CSRF token (set with `setCsrfToken`) on every state-changing request.
 * - "storefront": client storefronts; authenticate with store keys (Phase 6), never cookies.
 */
export function configureClient(options: { baseUrl: string; mode: ClientMode }): void {
  client.setConfig({
    baseUrl: options.baseUrl,
    credentials: options.mode === "admin" ? "include" : "omit",
  });
  if (options.mode === "admin" && !csrfInterceptorInstalled) {
    csrfInterceptorInstalled = true;
    client.interceptors.request.use((request) => {
      if (csrfToken && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
        request.headers.set("X-CSRF-Token", csrfToken);
      }
      return request;
    });
  }
}

/**
 * Client storefronts: point the client at the API and send the store key on every call.
 * Publishable keys (pk_) in the browser; secret keys (sk_) only on a server. See the storefront integration guide.
 */
export function configureStorefront(options: { baseUrl: string; storeKey: string }): void {
  storeKey = options.storeKey;
  configureClient({ baseUrl: options.baseUrl, mode: "storefront" });
  if (!storeKeyInterceptorInstalled) {
    storeKeyInterceptorInstalled = true;
    client.interceptors.request.use((request) => {
      request.headers.set("X-Store-Key", storeKey);
      return request;
    });
  }
}

/**
 * A separate client for a storefront's server, with its own store key (normally the secret `sk_` key).
 * Pass it to each call: `listPublicProducts({ client: api })`. Unlike `configureStorefront`, it shares nothing
 * with the browser's client, so server rendering can't pick up the publishable key, or the other way round.
 */
export function createStorefrontClient(options: { baseUrl: string; storeKey: string }): Client {
  return createClient({
    baseUrl: options.baseUrl,
    credentials: "omit",
    headers: { "X-Store-Key": options.storeKey },
  });
}

/** The dashboard calls this with `csrf_token` from the session response (login or GET /v1/auth/session). */
export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

/** The API's error body: `{ error: { code, message, fields? } }`. */
export type ApiErrorBody = { error: { code: string; message: string; fields?: Record<string, string> } };

export function isApiError(value: unknown): value is ApiErrorBody {
  return typeof value === "object" && value !== null && "error" in value;
}
