import { NextResponse } from "next/server";

import { callApi, endSession, foreignOrigin, relay, sessionToken, startSession } from "@/lib/customer-session";

/** Who is signed in, if anyone. */
export async function GET(request: Request) {
  const token = await sessionToken();
  if (!token) return NextResponse.json({ signed_in: false });
  const response = await callApi("customer/me", {}, { token, request });
  if (!response.ok) {
    if (response.status === 401) await endSession();
    return NextResponse.json({ signed_in: false });
  }
  return NextResponse.json({ signed_in: true, profile: await response.json() });
}

type Body =
  | { action: "login"; email: string; password: string; cart_token?: string | null }
  | { action: "register"; email: string; password: string; name?: string; cart_token?: string | null }
  | { action: "logout" }
  | { action: "update_profile"; name: string };

export async function POST(request: Request) {
  const refused = foreignOrigin(request);
  if (refused) return refused;
  const body = (await request.json()) as Body;
  const token = await sessionToken();

  if (body.action === "logout") {
    if (token) await callApi("customer/logout", { method: "POST" }, { token, request });
    await endSession();
    return NextResponse.json({ signed_in: false });
  }

  if (body.action === "update_profile") {
    if (!token) return NextResponse.json({ signed_in: false }, { status: 401 });
    const response = await callApi("customer/me", { method: "PATCH", body: JSON.stringify({ name: body.name }) }, { token, request });
    return relay(response);
  }

  if (body.action !== "login" && body.action !== "register") {
    return NextResponse.json({ error: { code: "invalid_action", message: "Unknown action." } }, { status: 400 });
  }

  // The guest's cart token goes along, so their cart joins the account.
  const response = await callApi(
    `customer/${body.action}`,
    {
      method: "POST",
      body: JSON.stringify(
        body.action === "register"
          ? { email: body.email, password: body.password, name: body.name ?? "" }
          : { email: body.email, password: body.password },
      ),
    },
    { cartToken: body.cart_token, request },
  );
  const result = await response.json().catch(() => ({}));
  if (!response.ok) return NextResponse.json(result, { status: response.status });
  if (result.token) await startSession(result.token);
  return NextResponse.json({
    signed_in: Boolean(result.token),
    profile: result.profile ?? null,
    needs_email_confirmation: Boolean(result.needs_email_confirmation),
  });
}
