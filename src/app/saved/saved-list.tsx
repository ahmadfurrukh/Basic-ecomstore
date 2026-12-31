"use client";

import { getPublicProduct, type PublicProduct } from "@commerce/sdk";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Price } from "@/components/price";
import { ProductImage } from "@/components/product-card";
import { QuickAdd } from "@/components/quick-add";
import { SaveButton } from "@/components/save-button";
import { useSaved } from "@/lib/saved";

export function SavedList() {
  const saved = useSaved();
  const [found, setFound] = useState<Record<string, PublicProduct | null>>({});
  useEffect(() => {
    let live = true;
    const missing = saved.filter((slug) => !(slug in found));
    if (missing.length === 0) return;
    void Promise.all(missing.map((slug) => getPublicProduct({ path: { slug } }))).then((results) => {
      if (live) setFound((now) => ({ ...now, ...Object.fromEntries(missing.map((slug, i) => [slug, results[i].data ?? null])) }));
    });
    return () => {
      live = false;
    };
  }, [saved, found]);

  if (saved.length === 0) {
    return (
      <div className="empty">
        <p>Press the heart on any item to keep it here.</p>
        <Link className="btn" href="/products">See everything</Link>
      </div>
    );
  }
  return (
    <ul className="shelves">
      {saved.map((slug) => {
        const product = found[slug];
        if (!product) return null;
        const prices = product.variants.map((variant) => variant.price_paisa);
        return (
          <li key={slug} className="card">
            <div className="stand">
              <Link href={`/products/${slug}`} tabIndex={-1} aria-hidden="true"><ProductImage slug={slug} image={product.images[0] ?? null} alt={product.name} sizes="(max-width: 720px) 50vw, 25vw" /></Link>
              <SaveButton slug={slug} name={product.name} />
            </div>
            <div className="card-text">
              <h2 className="h4"><Link href={`/products/${slug}`}>{product.name}</Link></h2>
              <Price price={Math.min(...prices)} maxPrice={Math.max(...prices)} />
              <QuickAdd slug={slug} name={product.name} choose={product.variants.length > 1} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
