import { listPublicProducts } from "@commerce/sdk";
import Link from "next/link";

import { ProductGrid, ProductImage } from "@/components/product-card";
import { SetupNotice } from "@/components/setup-notice";
import { loadCategories, loadStore, serverApi, shopperHeaders } from "@/lib/server";
import { site } from "@/site.config";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  // One call covers every product block on this page.
  const [store, categories, { data }] = await Promise.all([
    loadStore(),
    loadCategories(),
    listPublicProducts({ client: serverApi, headers: await shopperHeaders(), query: { sort: "newest", limit: 100 } }),
  ]);
  if (!store) return <SetupNotice />;

  const all = data?.items ?? [];
  const has = (tag: string) => all.some((product) => product.tags.includes(tag));
  const newest = all.slice(0, 4);
  const rest = (tag: string) => all.filter((product) => product.tags.includes(tag) && !newest.includes(product)).slice(0, 4);
  const second = has("best-seller") ? { tag: "best-seller", title: "Best sellers", items: rest("best-seller") } : { tag: "featured", title: "Start with these", items: rest("featured") };
  const materials = site.materials.filter((m) => m.image && has(m.tag)).slice(0, 4);
  const stories = site.stories.filter((s) => has(s.tag));
  const tiles = categories.filter((category) => category.parent_id === null).slice(0, 9);
  const { hero, care } = site;

  return (
    <main>
      <section className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={hero.image} srcSet="/img/wall-1200.jpg 1200w, /img/wall.jpg 2400w" sizes="(max-width: 820px) 175vw, 100vw" alt={hero.imageAlt} width={2400} height={1583} fetchPriority="high" />
        <div className="hero-copy">
          <h1 className="d1">{hero.title}</h1>
          <p className="lead">{hero.body}</p>
          <div className="row">
            <Link href={hero.cta.href} className="btn">{hero.cta.label}</Link>
            {materials.length > 1 && <Link href={hero.second.href} className="textbtn"><span>{hero.second.label}</span></Link>}
          </div>
        </div>
      </section>

      {materials.length > 1 && (
        <section id="materials" className="sec pad">
          <div className="sec-head">
            <h2 className="d2">Start with the material</h2>
            <p>What a thing is made of decides how it cooks and how long it lasts, so that is how our shop is arranged.</p>
          </div>
          <div className="mats" data-count={materials.length}>
            {materials.map((m) => (
              <Link key={m.tag} href={`/products?tag=${m.tag}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.image} alt="" loading="lazy" style={{ objectPosition: m.focus }} />
                <span className="urdu" lang="ur" dir="rtl">{m.urdu}</span>
                <span className="h4">{m.name}</span>
                <span className="muted">{m.body}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {newest.length > 0 && (
        <section className="sec wall">
          <div className="sec-head pad">
            <h2 className="d2">New on the shelf</h2>
            <Link className="textbtn" href="/products"><span>See everything</span></Link>
          </div>
          <ProductGrid products={newest} full />
        </section>
      )}

      <section className="split">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={care.image} alt={care.imageAlt} loading="lazy" width={900} height={900} />
        <div>
          <h2 className="d2">{care.title}</h2>
          <p className="lead">{care.body}</p>
          <Link className="textbtn" href="/care"><span>Read the care guides</span></Link>
        </div>
      </section>

      {second.items.length > 0 && (
        <section className="sec">
          <div className="sec-head pad">
            <h2 className="d2">{second.title}</h2>
            <Link className="textbtn" href={`/products?tag=${second.tag}`}><span>See all of them</span></Link>
          </div>
          <ProductGrid products={second.items} full />
        </section>
      )}

      {stories.length > 0 && (
        <section className="sec pad flush">
          <div className="pair" data-count={stories.length}>
            {stories.map((story) => (
              <Link key={story.tag} href={`/products?tag=${story.tag}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={story.image} alt={story.imageAlt} loading="lazy" />
                <span className="d3">{story.name}</span>
                <span>{story.body}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {tiles.length > 0 && (
        <section className="sec pad flush">
          <h2 className="d2 below">Or by the job</h2>
          <div className="cats">
            {tiles.map((category) => (
              <Link key={category.id} href={`/collections/${category.slug}`}>
                <span className="cat-photo"><ProductImage image={category.image} alt={category.name} sizes="76px" min={150} /></span>
                <span>
                  <span className="h4">{category.name}</span>
                  <br />
                  <span className="muted">{category.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="sec pad flush">
        <div className="three">
          <div>
            <h2 className="h4">{store.payment_methods.includes("cod") ? "Pay when it arrives" : "Pay by transfer"}</h2>
            <p>{store.payment_methods.includes("cod") ? "Pay the rider in cash. " : ""}{store.payment_methods.includes("manual_transfer") ? "Bank or wallet transfer works too. " : ""}No account needed to order.</p>
          </div>
          <div>
            <h2 className="h4">Know the delivery cost first</h2>
            <p>Enter your city at checkout and see the charge before you confirm.</p>
          </div>
          <div>
            <h2 className="h4">Talk to a person</h2>
            <p>{store.contact_phone ? `Call ${store.contact_phone}, or ` : ""}<Link className="link" href="/contact">{store.contact_phone ? "find other ways to reach us" : "Find out how to reach us"}</Link>.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
