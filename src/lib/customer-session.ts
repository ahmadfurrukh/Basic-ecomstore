import "server-only";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/*
 * The sign-in pattern from docs/storefront-integration-guide.md: the customer token lives in an httpOnly cookie on
 * the storefront's own domain, so browser scripts can never read it. The browser only ever calls this site's own
 * /api routes, and those call the Commerce API with the secret key.
 */

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const KEY = process.env.STORE_SECRET_KEY ?? "";
export const COOKIE = "customer_token";

type Caller = { token?: string; cartToken?: string | null; request: Request; idempotencyKey?: string };

/** So rate limits apply per shopper. Otherwise everyone arrives from this one server. */
function shopperIp(request: Request): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
}

/** Call the Commerce API as this storefront's server. */
export async function callApi(path: string, init: RequestInit, caller: Caller): Promise<Response> {
  const ip = shopperIp(caller.request);
  return fetch(`${API}/v1/${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Store-Key": KEY,
      ...(caller.token ? { Authorization: `Bearer ${caller.token}` } : {}),
      ...(caller.cartToken ? { "X-Cart-Token": caller.cartToken } : {}),
      ...(caller.idempotencyKey ? { "Idempotency-Key": caller.idempotencyKey } : {}),
      ...(ip ? { "X-Shopper-IP": ip } : {}),
    },
    cache: "no-store",
  });
}

export async function sessionToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

export async function startSession(token: string): Promise<void> {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/**
 * Routes that change something only answer this site's own pages. A browser always sends Origin on such
 * requests, so a missing or foreign one is refused.
 */
export function foreignOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  if (origin && origin === new URL(request.url).origin) return null;
  return NextResponse.json({ error: { code: "forbidden", message: "Not allowed." } }, { status: 403 });
}

/** Pass the API's answer straight back, and forget the cookie if the API no longer accepts the token. */
export async function relay(response: Response): Promise<NextResponse> {
  if (response.status === 401) await endSession();
  if (response.status === 204) return new NextResponse(null, { status: 204 });
  const body = await response.json().catch(() => ({ error: { code: "bad_gateway", message: "Please try again." } }));
  return NextResponse.json(body, { status: response.status });
}

export function signedOut(): NextResponse {
  return NextResponse.json({ error: { code: "unauthenticated", message: "Please sign in." } }, { status: 401 });
}
