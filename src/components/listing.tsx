import { listPublicProducts } from "@commerce/sdk";
import Link from "next/link";

import { serverApi, shopperHeaders } from "@/lib/server";

import { SearchIcon } from "./icons";
import { ProductGrid } from "./product-card";

export const SORTS = {
  newest: "Newest",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  name: "Name",
} as const;

export type Sort = keyof typeof SORTS;

export function parseSort(value: string | undefined): Sort | undefined {
  return value && value in SORTS ? (value as Sort) : undefined;
}

type Filters = { q?: string; category?: string; tag?: string; sort?: Sort; cursor?: string };

function href(path: string, params: Record<string, string | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

/** A page of products with sorting and "next page", for collections, search and shop-all. */
export async function Listing({ path, filters, keep = {} }: { path: string; filters: Filters; keep?: Record<string, string | undefined> }) {
  const { data, error } = await listPublicProducts({
    client: serverApi,
    headers: await shopperHeaders(),
    query: { q: filters.q, category: filters.category, tag: filters.tag, sort: filters.sort, cursor: filters.cursor, limit: 24 },
  });
  const items = data?.items ?? [];
  return (
    <>
      <div className="toolbar">
        <span className="small muted">
          {items.length === 0 ? "No products" : `${items.length}${data?.next_cursor ? "+" : ""} products`}
        </span>
        <div className="chips" aria-label="Sort by">
          {(Object.keys(SORTS) as Sort[]).map((sort) => (
            <Link
              key={sort}
              className="chip"
              aria-current={(filters.sort ?? "newest") === sort ? "page" : undefined}
              href={href(path, { ...keep, sort: sort === "newest" ? undefined : sort })}
              scroll={false}
            >
              {SORTS[sort]}
            </Link>
          ))}
        </div>
      </div>
      {error ? (
        <div className="alert alert-error">We couldn&apos;t load products right now. Please refresh in a moment.</div>
      ) : items.length === 0 ? (
        <div className="empty">
          <SearchIcon />
          <p className="muted">{filters.q ? `Nothing matches “${filters.q}”.` : "Nothing here yet. Check back soon."}</p>
          <Link href="/products" className="btn btn-dark">
            Browse all products
          </Link>
        </div>
      ) : (
        <ProductGrid products={items} />
      )}
      {(filters.cursor || data?.next_cursor) && (
        <div className="pager">
          {filters.cursor && (
            <Link className="btn btn-outline" href={href(path, { ...keep, sort: filters.sort })}>
              Back to start
            </Link>
          )}
          {data?.next_cursor && (
            <Link className="btn btn-dark" href={href(path, { ...keep, sort: filters.sort, cursor: data.next_cursor })}>
              Next page
            </Link>
          )}
        </div>
      )}
    </>
  );
}
