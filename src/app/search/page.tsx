import type { Metadata } from "next";
import Link from "next/link";

import { Listing, parseSort } from "@/components/listing";
import { site } from "@/site.config";

type Search = Promise<{ q?: string; sort?: string; cursor?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Search: ${q}` : "Search", robots: { index: false } };
}

export default async function SearchPage({ searchParams }: { searchParams: Search }) {
  const { q = "", sort, cursor } = await searchParams;
  const query = q.trim();
  return (
    <main className="page">
      <div className="page-head">
        <h1>{query ? `Results for “${query}”` : "Search"}</h1>
        {!query && <p className="muted">Type what you need in the box above, or try one of these.</p>}
        {!query && <div className="chips">{site.searches.map((word) => <Link key={word} className="chip" href={`/search?q=${encodeURIComponent(word)}`}>{word}</Link>)}</div>}
      </div>
      {query && <Listing path="/search" filters={{ q: query, sort: parseSort(sort), cursor }} keep={{ q: query }} />}
    </main>
  );
}
