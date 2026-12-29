import "server-only";

import { createStorefrontClient, getPublicStore, listPublicCategories, type PublicCategory } from "@commerce/sdk";
import { headers } from "next/headers";
import { cache } from "react";

import { site } from "@/site.config";

/**
 * Server-side calls use the secret key, which never reaches the browser. This client is separate from the
 * browser's one (src/lib/browser.ts), so the two keys can't mix during server rendering.
 */
export const serverApi = createStorefrontClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  storeKey: process.env.STORE_SECRET_KEY ?? "",
});

/** Sent with server calls, so rate limits apply per shopper and not to this whole server. */
export async function shopperHeaders(): Promise<Record<string, string>> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
  return ip ? { "X-Shopper-IP": ip } : {};
}

/** The store's public details, fetched once per request however many components ask. */
export const loadStore = cache(async () => {
  const { data } = await getPublicStore({ client: serverApi, headers: await shopperHeaders() });
  return data ? { ...data, name: site.name || data.name } : null;
});

/** Categories and collections in display order, fetched once per request. */
export const loadCategories = cache(async (): Promise<PublicCategory[]> => {
  const { data } = await listPublicCategories({ client: serverApi, headers: await shopperHeaders() });
  return data ?? [];
});
