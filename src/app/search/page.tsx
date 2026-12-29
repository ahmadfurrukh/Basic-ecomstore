import type { Metadata } from "next";

import { Listing, parseSort } from "@/components/listing";

type Search = Promise<{ q?: string; sort?: string; cursor?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Search: ${q}` : "Search", robots: { index: false } };
}

export default async function SearchPage({ searchParams }: { searchParams: Search }) {
  const { q = "", sort, cursor } = await searchParams;
  const query = q.trim();
  return (
    <main className="page container">
      <div className="page-head">
        <h1>{query ? `Results for “${query}”` : "Search"}</h1>
        <form action="/search" className="search-form" role="search" style={{ maxWidth: 560, marginTop: 8 }}>
          <input className="input" type="search" name="q" defaultValue={query} placeholder="Search products" aria-label="Search products" />
          <button className="btn btn-dark" type="submit">
            Search
          </button>
        </form>
      </div>
      {query && <Listing path="/search" filters={{ q: query, sort: parseSort(sort), cursor }} keep={{ q: query }} />}
    </main>
  );
}
