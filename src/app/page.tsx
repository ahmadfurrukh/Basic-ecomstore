import { listPublicProducts, type PublicProductSummary } from "@commerce/sdk";
import Link from "next/link";

import { ProductGrid, ProductImage } from "@/components/product-card";
import { RangeArt } from "@/components/range-art";
import { SetupNotice } from "@/components/setup-notice";
import { loadCategories, loadStore, serverApi, shopperHeaders } from "@/lib/server";
import { site } from "@/site.config";

async function products(query: { tag?: string; sort?: "newest"; limit: number }): Promise<PublicProductSummary[]> {
  const { data } = await listPublicProducts({ client: serverApi, headers: await shopperHeaders(), query });
  return data?.items ?? [];
}

/** A plus marker on a photo, leading into the shop. x and y are percentages of the photo. */
function Hotspot({ x, y, color, label }: { x: number; y: number; color: "orange" | "black"; label: string }) {
  return (
    <Link href="/products" className="hotspot" style={{ left: `${x}%`, top: `${y}%` }} aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/design/plus-${color}.svg`} alt="" width={40} height={40} />
    </Link>
  );
}

export default async function Home() {
  const [store, categories, newest, best] = await Promise.all([
    loadStore(),
    loadCategories(),
    products({ sort: "newest", limit: 8 }),
    products({ tag: site.bestSellers.tag, limit: 8 }),
  ]);
  if (!store) return <SetupNotice />;

  const topLevel = categories.filter((category) => category.parent_id === null).slice(0, 3);
  const ranges =
    topLevel.length > 0
      ? topLevel.map((category) => ({ title: category.name, href: `/collections/${category.slug}`, image: category.image }))
      : site.ranges.map((range) => ({ ...range, image: null }));
  const shelf = best.length > 0 ? best : newest;

  return (
    <main>
      <section className="hero container">
        <div className="hero-copy">
          <span className="eyebrow">{site.hero.eyebrow}</span>
          <h1>{site.hero.title}</h1>
          <p>{site.hero.body}</p>
          <Link href={site.hero.cta.href} className="btn btn-dark btn-cta">
            {site.hero.cta.label}
          </Link>
        </div>
        <div className="hero-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/design/hero.webp"
            alt="A bright living room with a cream armchair and a hanging lamp"
            width={768}
            height={1024}
          />
          <Hotspot x={29} y={33.4} color="orange" label="Shop lighting and decor" />
          <Hotspot x={73.7} y={63.3} color="orange" label="Shop for the living room" />
        </div>
      </section>

      {site.announcement && (
        <div className="container">
          <p className="offer">{site.announcement}</p>
        </div>
      )}

      <section className="ranges container" aria-label="Shop by category">
        {ranges.map((range) => (
          <Link key={range.href} href={range.href} className="range">
            <h2>{range.title}</h2>
            <span className="btn btn-dark btn-cta">Show more</span>
            <span className="range-media">
              {range.image ? (
                <ProductImage image={range.image} alt="" sizes="(min-width: 900px) 30vw, 50vw" />
              ) : (
                <RangeArt title={range.title} />
              )}
            </span>
          </Link>
        ))}
      </section>

      <section className="banner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/design/banner.webp" alt="" width={1366} height={568} loading="lazy" />
        <div className="banner-copy">
          <span className="eyebrow">{site.banner.eyebrow}</span>
          <h2>{site.banner.title}</h2>
          <Link href={site.banner.cta.href} className="btn btn-dark btn-cta">
            {site.banner.cta.label}
          </Link>
        </div>
      </section>

      <ul className="promises container">
        {site.promises.map((promise) => (
          <li key={promise.title}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/design/${promise.icon}.svg`} alt="" width={90} height={90} />
            <strong>{promise.title}</strong>
            <p>{promise.body}</p>
          </li>
        ))}
      </ul>

      <section className="room container">
        <h2>{site.room.title}</h2>
        <div className="room-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/design/room.webp"
            srcSet="/design/room-900.webp 900w, /design/room.webp 2200w"
            sizes="(min-width: 1366px) 1256px, 100vw"
            alt="A sunlit room with a framed print above a wooden sideboard"
            width={2200}
            height={1505}
            loading="lazy"
          />
          <Hotspot x={28.1} y={65.1} color="black" label="Shop decor for a sideboard" />
          <Hotspot x={83.4} y={53.2} color="black" label="Shop for a reading corner" />
        </div>
        <div className="room-foot">
          <div>
            <h3>{site.room.subtitle}</h3>
            <p>{site.room.body}</p>
          </div>
          <Link href={site.room.cta.href} className="btn btn-dark btn-cta">
            {site.room.cta.label}
          </Link>
        </div>
      </section>

      <section className="shelf container">
        <h2>{best.length > 0 ? site.bestSellers.title : site.bestSellers.fallbackTitle}</h2>
        {shelf.length > 0 ? (
          <ProductGrid products={shelf} />
        ) : (
          <p className="shelf-empty">We&apos;re still setting up the shop. The first pieces will appear here soon.</p>
        )}
      </section>
    </main>
  );
}
