import { callApi, foreignOrigin, relay, sessionToken, signedOut } from "@/lib/customer-session";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const refused = foreignOrigin(request);
  if (refused) return refused;
  const token = await sessionToken();
  if (!token) return signedOut();
  const { id } = await params;
  const body = await request.text();
  return relay(await callApi(`customer/addresses/${encodeURIComponent(id)}`, { method: "PUT", body }, { token, request }));
}

export async function DELETE(request: Request, { params }: Context) {
  const refused = foreignOrigin(request);
  if (refused) return refused;
  const token = await sessionToken();
  if (!token) return signedOut();
  const { id } = await params;
  return relay(await callApi(`customer/addresses/${encodeURIComponent(id)}`, { method: "DELETE" }, { token, request }));
}
