import { listPublicProducts, type PublicProductSummary } from "@commerce/sdk";
import Link from "next/link";

import { ArrowRightIcon, CashIcon, PinIcon, TruckIcon } from "@/components/icons";
import { ProductGrid, ProductImage } from "@/components/product-card";
import { SetupNotice } from "@/components/setup-notice";
import { loadCategories, loadStore, serverApi, shopperHeaders } from "@/lib/server";
import { site } from "@/site.config";

async function products(query: { tag?: string; sort?: "newest"; limit: number }): Promise<PublicProductSummary[]> {
  const { data } = await listPublicProducts({ client: serverApi, headers: await shopperHeaders(), query });
  return data?.items ?? [];
}

const PROMISE_ICONS = [CashIcon, TruckIcon, PinIcon];

export default async function Home() {
  const [store, categories, newest, ...sections] = await Promise.all([
    loadStore(),
    loadCategories(),
    products({ sort: "newest", limit: 8 }),
    ...site.sections.map((section) => products({ tag: section.tag, limit: 8 })),
  ]);
  if (!store) return <SetupNotice />;

  const heroImages = newest.filter((product) => product.image).slice(0, 2);
  const tiles = categories.filter((category) => category.parent_id === null).slice(0, 8);

  return (
    <main>
      <section className="hero">
        <div className="container hero-inner">
          <div className="stack" style={{ gap: 20 }}>
            <span className="eyebrow">{site.hero.eyebrow}</span>
            <h1>{site.hero.title}</h1>
            <p className="lead">{site.hero.body}</p>
            <div className="row">
              <Link href={site.hero.cta.href} className="btn btn-primary btn-lg">
                {site.hero.cta.label}
              </Link>
              <Link href="/track" className="btn btn-outline btn-lg">
                Track an order
              </Link>
            </div>
          </div>
          {heroImages.length === 2 && (
            <div className="hero-art" aria-hidden="true">
              {heroImages.map((product) => (
                <Link key={product.id} href={`/products/${product.slug}`} className="tile" tabIndex={-1}>
                  <ProductImage image={product.image} alt={product.name} sizes="(min-width: 900px) 22vw, 45vw" priority />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="promises">
        {site.promises.map((promise, index) => {
          const Icon = PROMISE_ICONS[index % PROMISE_ICONS.length];
          return (
            <div key={promise.title} className="promise">
              <Icon />
              <div>
                <strong>{promise.title}</strong>
                <span className="small muted">{promise.body}</span>
              </div>
            </div>
          );
        })}
      </div>

      {tiles.length > 0 && (
        <section className="section container">
          <div className="section-head">
            <div>
              <h2>Shop by category</h2>
            </div>
          </div>
          <div className="category-grid">
            {tiles.map((category) => (
              <Link
                key={category.id}
                href={`/collections/${category.slug}`}
                className={`category-tile${category.image ? "" : " no-image"}`}
              >
                {category.image && <ProductImage image={category.image} alt={category.name} sizes="(min-width: 768px) 25vw, 50vw" />}
                <span className="label">{category.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {site.sections.map((section, index) =>
        sections[index].length > 0 ? (
          <section key={section.tag} className="section container">
            <div className="section-head">
              <div>
                <h2>{section.title}</h2>
                <p>{section.subtitle}</p>
              </div>
              <Link href={`/products?tag=${encodeURIComponent(section.tag)}`} className="row small" style={{ gap: 6, fontWeight: 600 }}>
                View all <ArrowRightIcon className="icon-sm" />
              </Link>
            </div>
            <ProductGrid products={sections[index].slice(0, 4)} />
          </section>
        ) : null,
      )}

      <section className="section container">
        <div className="section-head">
          <div>
            <h2>New arrivals</h2>
            <p>The latest additions to {store.name}</p>
          </div>
          <Link href="/products?sort=newest" className="row small" style={{ gap: 6, fontWeight: 600 }}>
            View all <ArrowRightIcon className="icon-sm" />
          </Link>
        </div>
        {newest.length > 0 ? (
          <ProductGrid products={newest} />
        ) : (
          <p className="muted">No products yet. Add some in the dashboard and set them to live.</p>
        )}
      </section>
    </main>
  );
}
