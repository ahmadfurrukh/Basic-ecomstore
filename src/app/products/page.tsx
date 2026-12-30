import type { Metadata } from "next";
import Link from "next/link";

import { Listing, parseSort } from "@/components/listing";
import { loadCategories } from "@/lib/server";
import { tagInfo } from "@/site.config";

type Search = { sort?: string; cursor?: string; tag?: string };

const heading = (tag?: string) => tagInfo(tag)?.name ?? "Everything in the shop";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  const { tag } = await searchParams;
  return { title: heading(tag), alternates: { canonical: tag ? `/products?tag=${encodeURIComponent(tag)}` : "/products" } };
}

export default async function AllProducts({ searchParams }: { searchParams: Promise<Search> }) {
  const { sort, cursor, tag } = await searchParams;
  const info = tagInfo(tag);
  const categories = await loadCategories();
  return (
    <main className="page">
      <div className="page-head">
        <div className="spread">
          <h1>{heading(tag)}</h1>
          {info?.urdu && <span className="urdu" lang="ur" dir="rtl" style={{ fontSize: 40, lineHeight: 1.7 }}>{info.urdu}</span>}
        </div>
        {info?.body && <p className="lead">{info.body}</p>}
        {!tag && categories.length > 0 && (
          <nav className="chips" aria-label="Categories">
            {categories.filter((c) => c.parent_id === null).map((c) => <Link key={c.id} href={`/collections/${c.slug}`} className="chip">{c.name}</Link>)}
          </nav>
        )}
      </div>
      <Listing path="/products" filters={{ sort: parseSort(sort), cursor, tag }} keep={{ tag }} />
    </main>
  );
}
