import type { Metadata } from "next";

import { Listing, parseSort } from "@/components/listing";
import { site } from "@/site.config";

type Search = { sort?: string; cursor?: string; tag?: string };

function heading(tag?: string): string {
  return site.sections.find((section) => section.tag === tag)?.title ?? site.badges[tag ?? ""] ?? "All products";
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  return { title: heading((await searchParams).tag) };
}

export default async function AllProducts({ searchParams }: { searchParams: Promise<Search> }) {
  const { sort, cursor, tag } = await searchParams;
  return (
    <main className="page container">
      <div className="page-head">
        <h1>{heading(tag)}</h1>
      </div>
      <Listing path="/products" filters={{ sort: parseSort(sort), cursor, tag }} keep={{ tag }} />
    </main>
  );
}
