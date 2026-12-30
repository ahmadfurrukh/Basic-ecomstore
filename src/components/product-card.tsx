import type { PublicImage, PublicProductSummary } from "@commerce/sdk";
import Link from "next/link";

import { imageUrl, srcSet } from "@/lib/format";
import { site } from "@/site.config";

import { Price } from "./price";
import { QuickAdd } from "./quick-add";

export function ProductImage({
  image,
  alt,
  sizes,
  min = 600,
  priority,
}: {
  image: PublicImage | null;
  alt: string;
  sizes: string;
  min?: number;
  priority?: boolean;
}) {
  if (!image || Object.keys(image.urls).length === 0) {
    return (
      <div className="placeholder-art" aria-hidden="true">
        {alt.trim().charAt(0).toUpperCase()}
      </div>
    );
  }
  return (
    // Images are already resized by the API's worker, so a plain <img> with srcSet is all that's needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl(image, min)}
      srcSet={srcSet(image)}
      sizes={sizes}
      alt={image.alt_text || alt}
      loading={priority ? "eager" : "lazy"}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
    />
  );
}

/** A product standing on the shelf line. `columns` is how many fit on a wide screen. */
export function ProductGrid({ products, columns = 4, full }: { products: PublicProductSummary[]; columns?: 3 | 4; full?: boolean }) {
  return (
    <ul className={`shelves${columns === 4 ? " four" : ""}${full ? " full" : ""}`} style={{ "--n": columns } as React.CSSProperties}>
      {products.map((product, index) => {
        const href = `/products/${product.slug}`;
        const sale = product.compare_at_paisa !== null && product.compare_at_paisa > product.min_price_paisa;
        const badge = product.tags.find((tag) => site.badges[tag]);
        const note = !product.available ? "Sold out" : sale ? "Sale" : badge ? site.badges[badge] : null;
        return (
          <li key={product.id} className="card">
            <div className="stand">
              <Link href={href} tabIndex={-1} aria-hidden="true">
                <ProductImage image={product.image} alt={product.name} sizes={`(max-width: 720px) 50vw, (max-width: 1000px) 40vw, ${Math.round(100 / columns)}vw`} priority={index < columns && !full} />
              </Link>
              {note && <span className="tag">{note}</span>}
            </div>
            <div className="card-text">
              <h3 className="h4"><Link href={href}>{product.name}</Link></h3>
              <Price price={product.min_price_paisa} maxPrice={product.max_price_paisa} compareAt={product.compare_at_paisa} />
              {product.available && <QuickAdd slug={product.slug} name={product.name} choose={product.max_price_paisa > product.min_price_paisa} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
