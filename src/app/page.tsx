import { listPublicProducts } from "@commerce/sdk";
import Link from "next/link";

import { AddSet } from "@/components/add-set";
import { Hero } from "@/components/hero";
import { CashIcon, PhoneIcon, SwapIcon, TruckIcon } from "@/components/icons";
import { ProductGrid, ProductImage } from "@/components/product-card";
import { SetupNotice } from "@/components/setup-notice";
import { rupees } from "@/lib/format";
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
  const tagged = (tag: string) => all.filter((product) => product.tags.includes(tag));
  const bySlug = new Map(all.map((product) => [product.slug, product]));
  const pick = (slugs: string[]) => slugs.flatMap((slug) => bySlug.get(slug) ?? []);
  const picked = pick(site.picks);
  const picks = picked.length >= 4 ? picked : all.slice(0, 8);
  const rest = all.filter((product) => !picks.includes(product)).slice(0, 23);
  const ramadan = tagged("ramadan").slice(0, 4);
  const sets = site.sets.map((set) => ({ ...set, products: pick(set.items) })).filter((set) => set.products.length === set.items.length);
  const chosen = site.tiles.flatMap((tile) => {
    const category = categories.find((c) => c.slug === tile.slug);
    return category ? [{ category, urdu: tile.urdu }] : [];
  });
  const tiles = chosen.length > 0 ? chosen : categories.filter((c) => c.parent_id === null).slice(0, 6).map((category) => ({ category, urdu: "" }));
  const cod = store.payment_methods.includes("cod");
  const phone = store.contact_phone;

  return (
    <main>
      <Hero />

      <div className="vow">
        <ul className="pad">
          {cod && <li><CashIcon /><div><b>Pay cash at your door</b><span>No card needed</span></div></li>}
          <li><TruckIcon /><div><b>All over Pakistan</b><span>See the charge before you order</span></div></li>
          <li><SwapIcon /><div><b>{site.exchangeDays}-day exchange</b><span>On unused items</span></div></li>
          <li><PhoneIcon /><div>{phone ? <><b><a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></b><span>Talk to a person</span></> : <><b><Link href="/contact">Contact us</Link></b><span>Talk to a person</span></>}</div></li>
        </ul>
      </div>

      {tiles.length > 0 && (
        <section className="band pad">
          <div className="top"><h2>What do you need today?</h2><Link className="more" href="/products">All {all.length} items</Link></div>
          <div className="tiles">
            {tiles.map(({ category, urdu }) => (
              <Link key={category.id} href={`/collections/${category.slug}`}>
                <ProductImage image={category.image} alt="" sizes="(max-width: 900px) 33vw, 210px" min={400} />
                <b>{category.name}</b>
                {urdu && <span lang="ur" dir="rtl">{urdu}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {picks.length > 0 && (
        <section className="band pad flush">
          <div className="top"><h2>Start with these</h2><Link className="more" href="/products">See everything</Link></div>
          <ProductGrid products={picks} under="trending" />
        </section>
      )}

      {ramadan.length > 0 && (
        <section className="ram band">
          <div className="pad ram-in">
            <div>
              <p className="ur" lang="ur" dir="rtl">رمضان</p>
              <h2>Get the kitchen ready for Ramadan</h2>
              <p>Less time frying, less time washing up. Order early so it reaches you before the first roza.</p>
              <Link className="btn btn-pale" href="/products?tag=ramadan">See all Ramadan items</Link>
            </div>
            <ProductGrid products={ramadan} under="trending" />
          </div>
        </section>
      )}

      {sets.length > 0 && (
        <section className="band pad">
          <div className="top"><h2>Things that work together</h2></div>
          <div className="sets">
            {sets.map((set) => (
              <article key={set.name} className="set">
                <figure>{set.products.map((p) => <Link key={p.id} href={`/products/${p.slug}`} aria-label={p.name}><ProductImage slug={p.slug} image={p.image} alt="" sizes="(max-width: 900px) 50vw, 320px" /></Link>)}</figure>
                <div>
                  <h3>{set.name}</h3>
                  <p>{set.text}</p>
                  <ul>{set.products.map((p) => <li key={p.id}>{p.name}, {rupees(p.min_price_paisa)}</li>)}</ul>
                  {set.products.every((p) => p.available) ? <AddSet slugs={set.items} name={set.name} /> : <span className="muted">Sold out for now</span>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className="band pad flush">
          <div className="top"><h2>More for your kitchen</h2><Link className="more" href="/products">All {all.length} items</Link></div>
          <ProductGrid products={rest} />
        </section>
      )}

      <section className="wide-pic">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={site.care.image} alt={site.care.imageAlt} loading="lazy" />
        <div className="pad"><h2>{site.care.title}</h2><p>{site.care.body}</p><Link className="btn btn-pale" href="/care">Read the iron care guide</Link></div>
      </section>

      <section className="band pad">
        <div className="top"><h2>How ordering works</h2></div>
        <ol className="steps">
          <li><b>Fill your bag</b>Choose what you need. No account.</li>
          <li><b>Give your address</b>Name, phone, city and street.</li>
          <li><b>Place the order</b>You get an order number to track it.</li>
          <li><b>{cod ? "Pay the rider" : "Pay and receive"}</b>{cod ? "Cash, when the parcel reaches you." : "Checkout shows how to pay."}</li>
        </ol>
      </section>

      <section className="faq band">
        <div className="pad faq-in">
          <h2>Before you order</h2>
          <div>
            {cod && <details open><summary>Do I pay anything now?</summary><p>No. Choose cash on delivery and pay the rider when your parcel arrives.</p></details>}
            <details><summary>How much is delivery?</summary><p>Checkout shows the charge for your city before you place the order.</p></details>
            <details><summary>What if I need to exchange something?</summary><p>Contact us within {site.exchangeDays} days. The item must be unused.</p></details>
          </div>
        </div>
      </section>
    </main>
  );
}
