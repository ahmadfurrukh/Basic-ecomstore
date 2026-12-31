import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CategoryChips, Listing, parseSort } from "@/components/listing";
import { loadCategories, loadStore } from "@/lib/server";

type Params = Promise<{ slug: string }>;
type Search = Promise<{ sort?: string; cursor?: string }>;

async function find(slug: string) {
  const categories = await loadCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    // No store either means the API is asleep or down, not that the category is missing.
    if (!(await loadStore())) throw new Error("The store could not be loaded.");
    notFound();
  }
  return { category, categories };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await find((await params).slug);
  return { title: category.seo_title || category.name, description: category.seo_description || category.description || undefined, alternates: { canonical: `/collections/${category.slug}` } };
}

export default async function Collection({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { slug } = await params;
  const { sort, cursor } = await searchParams;
  const { category, categories } = await find(slug);
  const parent = categories.find((c) => c.id === category.parent_id);
  const children = categories.filter((c) => c.parent_id === category.id);
  return (
    <main className="page">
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
        {category.description && <p className="lead">{category.description}</p>}
        <CategoryChips categories={categories} current={parent?.slug ?? slug} />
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
