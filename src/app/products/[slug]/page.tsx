import { getPublicProduct, listPublicProducts, type PublicProduct } from "@commerce/sdk";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

import { ProductGrid } from "@/components/product-card";
import { whatsappLink } from "@/lib/format";
import { loadCategories, loadStore, serverApi, shopperHeaders } from "@/lib/server";

import { ProductView } from "./product-view";

type Params = Promise<{ slug: string }>;

const load = cache(async (slug: string): Promise<PublicProduct> => {
  const { data, error } = await getPublicProduct({ client: serverApi, headers: await shopperHeaders(), path: { slug } });
  const moved = (error as { error?: { code?: string; fields?: { slug?: string } } } | undefined)?.error;
  // A product whose handle changed (or came from Shopify under an old one) answers with a 301 to its new address.
  if (moved?.code === "moved" && moved.fields?.slug) permanentRedirect(`/products/${moved.fields.slug}`);
  if (!data) notFound();
  return data;
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await load((await params).slug);
  const image = product.images[0];
  return {
    title: product.seo_title || product.name,
    description: product.seo_description || product.short_description || undefined,
    openGraph: image ? { images: [{ url: Object.values(image.urls).at(-1) ?? "" }] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [product, categories, store] = await Promise.all([load(slug), loadCategories(), loadStore()]);
  const category = categories.find((c) => product.category_ids.includes(c.id));

  const { data: related } = category
    ? await listPublicProducts({ client: serverApi, headers: await shopperHeaders(), query: { category: category.slug, limit: 9 } })
    : { data: undefined };
  const others = (related?.items ?? []).filter((p) => p.id !== product.id).slice(0, 4);

  // Exact stock counts only come with the secret key. This store shows "in stock / only a few left" instead,
  // so the counts never reach the browser.
  const forBrowser: PublicProduct = {
    ...product,
    variants: product.variants.map((variant) => ({ ...variant, available_quantity: null })),
  };
  const whatsapp = store ? whatsappLink(store.whatsapp_number, `Hi! I have a question about ${product.name}`) : null;

  return (
    <main className="page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        {category && (
          <>
            <Link href={`/collections/${category.slug}`}>{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span aria-current="page">{product.name}</span>
      </nav>
      <ProductView
        product={forBrowser}
        whatsapp={whatsapp}
        paymentMethods={store?.payment_methods ?? []}
      />
      {others.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>You may also like</h2>
          </div>
          <ProductGrid products={others} />
        </section>
      )}
    </main>
  );
}
