import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Listing, parseSort } from "@/components/listing";
import { loadCategories } from "@/lib/server";

type Params = Promise<{ slug: string }>;
type Search = Promise<{ sort?: string; cursor?: string }>;

async function find(slug: string) {
  const categories = await loadCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  return { category, categories };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await find((await params).slug);
  return { title: category.seo_title || category.name, description: category.seo_description || category.description || undefined };
}

export default async function Collection({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { slug } = await params;
  const { sort, cursor } = await searchParams;
  const { category, categories } = await find(slug);
  const parent = categories.find((c) => c.id === category.parent_id);
  const children = categories.filter((c) => c.parent_id === category.id);
  return (
    <main className="page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        {parent && (
          <>
            <Link href={`/collections/${parent.slug}`}>{parent.name}</Link>
            <span>/</span>
          </>
        )}
        <span aria-current="page">{category.name}</span>
      </nav>
      <div className="page-head">
        <h1>{category.name}</h1>
        {category.description && <p className="muted" style={{ maxWidth: "65ch" }}>{category.description}</p>}
        {children.length > 0 && (
          <div className="chips" style={{ marginTop: 8 }}>
            {children.map((child) => (
              <Link key={child.id} href={`/collections/${child.slug}`} className="chip">
                {child.name}
              </Link>
            ))}
          </div>
        )}
      </div>
      <Listing path={`/collections/${slug}`} filters={{ category: slug, sort: parseSort(sort), cursor }} />
    </main>
  );
}
