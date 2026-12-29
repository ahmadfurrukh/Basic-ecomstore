import { callApi, foreignOrigin, relay, sessionToken, signedOut } from "@/lib/customer-session";

/** The signed-in shopper's saved addresses. */
export async function GET(request: Request) {
  const token = await sessionToken();
  if (!token) return signedOut();
  return relay(await callApi("customer/addresses", {}, { token, request }));
}

export async function POST(request: Request) {
  const refused = foreignOrigin(request);
  if (refused) return refused;
  const token = await sessionToken();
  if (!token) return signedOut();
  const body = await request.text();
  return relay(await callApi("customer/addresses", { method: "POST", body }, { token, request }));
}
