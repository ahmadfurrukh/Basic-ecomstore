import { callApi, relay, sessionToken, signedOut } from "@/lib/customer-session";

/** One of the signed-in shopper's orders, with its items and timeline. */
export async function GET(request: Request, { params }: { params: Promise<{ number: string }> }) {
  const token = await sessionToken();
  if (!token) return signedOut();
  const { number } = await params;
  return relay(await callApi(`customer/orders/${encodeURIComponent(number)}`, {}, { token, request }));
}
