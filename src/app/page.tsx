import { listPublicProducts, type PublicProductSummary } from "@commerce/sdk";
import Link from "next/link";

import { ArrowRightIcon, CashIcon, PinIcon, TruckIcon } from "@/components/icons";
import { DecorArt, Niche } from "@/components/niche";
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

  const heroProducts = newest.filter((product) => product.image).slice(0, 3);
  const tiles = categories.filter((category) => category.parent_id === null).slice(0, 8);

  return (
    <main>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1>{site.hero.title}</h1>
            <p className="lead">{site.hero.body}</p>
            <div className="row">
              <Link href={site.hero.cta.href} className="btn btn-accent btn-lg">
                {site.hero.cta.label}
              </Link>
              <Link href="/track" className="btn btn-ghost btn-lg">
                Track an order
              </Link>
            </div>
          </div>
          {/* Photos of the newest products, with a drawn piece wherever there isn't one yet. */}
          <div className="hero-niches" aria-hidden="true">
            {[0, 1, 2].map((slot) => {
              const product = heroProducts[slot];
              if (!product) {
                return (
                  <Niche key={slot}>
                    <DecorArt index={slot} />
                  </Niche>
                );
              }
              return (
                <Link key={slot} href={`/products/${product.slug}`} tabIndex={-1}>
                  <Niche>
                    <ProductImage image={product.image} alt="" sizes="(min-width: 900px) 20vw, 33vw" priority />
                  </Niche>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <ul className="promises container">
        {site.promises.map((promise, index) => {
          const Icon = PROMISE_ICONS[index % PROMISE_ICONS.length];
          return (
            <li key={promise.title} className="promise">
              <Icon />
              <div>
                <strong>{promise.title}</strong>
                <span className="small muted">{promise.body}</span>
              </div>
            </li>
          );
        })}
      </ul>

      {tiles.length > 0 && (
        <section className="section container">
          <div className="section-head">
            <h2>Shop by category</h2>
          </div>
          <div className="category-grid">
            {tiles.map((category, index) => (
              <Link key={category.id} href={`/collections/${category.slug}`} className="category-tile">
                <Niche>
                  {category.image ? (
                    <ProductImage image={category.image} alt="" sizes="(min-width: 768px) 25vw, 50vw" />
                  ) : (
                    <DecorArt index={index} />
                  )}
                </Niche>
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
              <Link href={`/products?tag=${encodeURIComponent(section.tag)}`} className="view-all">
                View all <ArrowRightIcon className="icon-sm" />
              </Link>
            </div>
            <ProductGrid products={sections[index].slice(0, 4)} />
          </section>
        ) : null,
      )}

      {newest.length > 0 ? (
        <section className="section container">
          <div className="section-head">
            <div>
              <h2>New arrivals</h2>
              <p>The latest additions to {store.name}</p>
            </div>
            <Link href="/products?sort=newest" className="view-all">
              View all <ArrowRightIcon className="icon-sm" />
            </Link>
          </div>
          <ProductGrid products={newest} />
        </section>
      ) : (
        <section className="section container">
          <div className="opening">
            <h2>The first pieces go up soon</h2>
            <p>We&apos;re still setting up the shop. New arrivals will appear here as we add them.</p>
          </div>
        </section>
      )}
    </main>
  );
}
