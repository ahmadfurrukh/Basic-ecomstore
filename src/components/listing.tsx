import { listPublicProducts, type PublicCategory } from "@commerce/sdk";
import Link from "next/link";

import { serverApi, shopperHeaders } from "@/lib/server";

import { ProductGrid } from "./product-card";
import { SortPicker } from "./sort-picker";

export const SORTS = {
  newest: "Newest",
  price_asc: "Price, low to high",
  price_desc: "Price, high to low",
  name: "Name",
} as const;

export type Sort = keyof typeof SORTS;

/** The row of categories above every list, so shoppers can move sideways without going back. */
export function CategoryChips({ categories, current }: { categories: PublicCategory[]; current?: string }) {
  const top = categories.filter((c) => c.parent_id === null);
  if (top.length === 0) return null;
  return (
    <nav className="chips scroll" aria-label="Categories">
      <Link href="/products" className="chip" aria-current={current === "" ? "page" : undefined}>All</Link>
      <Link href="/products?tag=trending" className="chip" aria-current={current === "trending" ? "page" : undefined}>Trending</Link>
      {top.map((c) => <Link key={c.id} href={`/collections/${c.slug}`} className="chip" aria-current={c.slug === current ? "page" : undefined}>{c.name}</Link>)}
    </nav>
  );
}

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
        <p className="muted">{items.length === 0 ? "No items" : `${items.length}${data?.next_cursor ? "+" : ""} ${items.length === 1 ? "item" : "items"}`}</p>
        <SortPicker value={filters.sort ?? "newest"} choices={(Object.keys(SORTS) as Sort[]).map((sort) => ({ sort, label: SORTS[sort], href: href(path, { ...keep, sort: sort === "newest" ? undefined : sort }) }))} />
      </div>
      {error ? (
        <div className="alert alert-error">We couldn&apos;t load products right now. Please refresh in a moment.</div>
      ) : items.length === 0 ? (
        <div className="empty">
          <h2 className="d3">{filters.q ? `Nothing found for “${filters.q}”` : "Nothing here yet"}</h2>
          <p>{filters.q ? "Try a simpler word, like tawa or box." : "New pieces are on their way."}</p>
          <Link href="/products" className="btn">
            See everything
          </Link>
        </div>
      ) : (
        <ProductGrid products={items} under={filters.tag} eager />
      )}
      {(filters.cursor || data?.next_cursor) && (
        <div className="pager">
          {filters.cursor && (
            <Link className="btn btn-outline" href={href(path, { ...keep, sort: filters.sort })}>
              Back to start
            </Link>
          )}
          {data?.next_cursor && (
            <Link className="btn" href={href(path, { ...keep, sort: filters.sort, cursor: data.next_cursor })}>
              Next page
            </Link>
          )}
        </div>
      )}
    </>
  );
}
