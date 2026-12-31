import { getPublicProduct, listPublicProducts, type PublicProduct } from "@commerce/sdk";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

import { ProductGrid } from "@/components/product-card";
import { whatsappLink } from "@/lib/format";
import { loadCategories, loadStore, serverApi, shopperHeaders } from "@/lib/server";
import { site } from "@/site.config";

import { ProductView } from "./product-view";

type Params = Promise<{ slug: string }>;

const load = cache(async (slug: string): Promise<PublicProduct> => {
  const { data, error, response } = await getPublicProduct({ client: serverApi, headers: await shopperHeaders(), path: { slug } });
  const moved = (error as { error?: { code?: string; fields?: { slug?: string } } } | undefined)?.error;
  // A product whose handle changed (or came from Shopify under an old one) answers with a 301 to its new address.
  if (moved?.code === "moved" && moved.fields?.slug) permanentRedirect(`/products/${moved.fields.slug}`);
  if (response?.status === 404) notFound();
  // The API is asleep or down: show the page that retries, never "not found", so shoppers and search engines come back.
  if (!data) throw new Error("The product could not be loaded.");
  return data;
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await load((await params).slug);
  const image = product.images[0];
  return {
    title: product.seo_title || product.name,
    description: product.seo_description || product.short_description || undefined,
    alternates: { canonical: `/products/${product.slug}` },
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description,
    image: product.images.map((image) => Object.values(image.urls).at(-1)),
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      url: `${site.url}/products/${product.slug}`,
      priceCurrency: "PKR",
      price: variant.price_paisa / 100,
      availability: `https://schema.org/${variant.availability === "out" ? "OutOfStock" : "InStock"}`,
    })),
  };

  return (
    <main className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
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
        phone={store?.contact_phone || null}
        paymentMethods={store?.payment_methods ?? []}
      />
      <div className="facts two-up">
        <section>
          <h2 className="d3">Details</h2>
          {/* Sanitised by the API before it was stored, so it's safe to render as HTML. */}
          {product.description && <div className="prose" dangerouslySetInnerHTML={{ __html: product.description }} />}
        </section>
        <section>
          <h2 className="d3">Delivery and payment</h2>
          <div className="prose">
            <p>We deliver across Pakistan. Checkout shows the charge for your city before you order.</p>
            {store?.payment_methods.includes("cod") && <p>Pay in cash when your parcel arrives.</p>}
            {store?.payment_methods.includes("manual_transfer") && <p>Or pay by bank or wallet transfer. Checkout shows the details first.</p>}
            <p>Exchange unused items within {site.exchangeDays} days. <Link href="/exchanges">How exchanges work</Link></p>
          </div>
        </section>
      </div>
      {others.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="d2">You may also like</h2>
          </div>
          <ProductGrid products={others} />
        </section>
      )}
    </main>
  );
}
