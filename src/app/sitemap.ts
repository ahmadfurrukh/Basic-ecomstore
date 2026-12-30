import { listPublicProducts } from "@commerce/sdk";
import type { MetadataRoute } from "next";

import { loadCategories, serverApi } from "@/lib/server";
import { site } from "@/site.config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/products", "/delivery", "/exchanges", "/care", "/about", "/contact", "/privacy", "/terms"];
  for (const category of await loadCategories()) paths.push(`/collections/${category.slug}`);
  let cursor: string | undefined;
  do {
    const { data } = await listPublicProducts({ client: serverApi, query: { limit: 100, cursor } });
    for (const product of data?.items ?? []) paths.push(`/products/${product.slug}`);
    cursor = data?.next_cursor ?? undefined;
  } while (cursor);
  for (const m of site.materials) paths.push(`/products?tag=${m.tag}`);
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
