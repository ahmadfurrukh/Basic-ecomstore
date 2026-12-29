import { NextResponse } from "next/server";

import { callApi, foreignOrigin, relay, sessionToken } from "@/lib/customer-session";

/**
 * Place the order from this site's server, so a signed-in shopper's order is saved to their account (their token
 * never leaves the httpOnly cookie). Guests go the same way. Totals are worked out by the API, never here.
 */
export async function POST(request: Request) {
  const refused = foreignOrigin(request);
  if (refused) return refused;
  const { cart_token: cartToken, idempotency_key: idempotencyKey, order } = await request.json();
  if (typeof cartToken !== "string" || typeof idempotencyKey !== "string" || typeof order !== "object" || order === null) {
    return NextResponse.json({ error: { code: "invalid_request", message: "Please try again." } }, { status: 400 });
  }
  const token = await sessionToken();
  const response = await callApi(
    "storefront/checkout",
    { method: "POST", body: JSON.stringify(order) },
    { token, cartToken, idempotencyKey, request },
  );
  // A stale sign-in shouldn't block a purchase: try again as a guest.
  if (response.status === 401 && token) {
    return relay(await callApi("storefront/checkout", { method: "POST", body: JSON.stringify(order) }, { cartToken, idempotencyKey, request }));
  }
  return relay(response);
}
