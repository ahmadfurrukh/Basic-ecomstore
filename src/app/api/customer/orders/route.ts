import { callApi, relay, sessionToken, signedOut } from "@/lib/customer-session";

/** The signed-in shopper's orders, newest first. */
export async function GET(request: Request) {
  const token = await sessionToken();
  if (!token) return signedOut();
  const offset = Number(new URL(request.url).searchParams.get("offset") ?? 0) || 0;
  return relay(await callApi(`customer/orders?offset=${offset}&limit=20`, {}, { token, request }));
}
