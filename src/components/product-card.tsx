import type { PublicImage, PublicProductSummary } from "@commerce/sdk";
import Link from "next/link";

import { imageUrl, srcSet } from "@/lib/format";
import { site } from "@/site.config";

import { Price } from "./price";
import { QuickAdd } from "./quick-add";
import { SaveButton } from "./save-button";

export function ProductImage({
  image,
  alt,
  sizes,
  min = 600,
  priority,
  slug,
}: {
  image: PublicImage | null;
  alt: string;
  sizes: string;
  min?: number;
  priority?: boolean;
  /** A product's web address. If the dashboard has no photo yet, the shop's own copy in public/img/p is used. */
  slug?: string;
}) {
  if (!image || Object.keys(image.urls).length === 0) {
    // eslint-disable-next-line @next/next/no-img-element
    if (slug && site.urdu[slug]) return <img src={`/img/p/${slug}.jpg`} alt={alt} width={800} height={800} loading={priority ? "eager" : "lazy"} />;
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

/** Product cards, all the same shape so they are quick to compare. `columns` is how many fit on a wide screen. */
export function ProductGrid({ products, columns = 4, eager, under }: { products: PublicProductSummary[]; columns?: 3 | 4 | 5; eager?: boolean; /** The tag this list is already about, so its label is not repeated on every photo. */ under?: string }) {
  return (
    <ul className="shelves" style={{ "--n": columns } as React.CSSProperties}>
      {products.map((product, index) => {
        const href = `/products/${product.slug}`;
        const sale = product.compare_at_paisa !== null && product.compare_at_paisa > product.min_price_paisa;
        const badge = product.tags.find((tag) => site.badges[tag] && tag !== under);
        const note = !product.available ? "Sold out" : sale ? "Sale" : badge ? site.badges[badge] : null;
        return (
          <li key={product.id} className="card">
            <div className="stand">
              <Link href={href} tabIndex={-1} aria-hidden="true">
                <ProductImage slug={product.slug} image={product.image} alt={product.name} sizes={`(max-width: 720px) 50vw, (max-width: 1000px) 33vw, ${Math.round(100 / columns)}vw`} priority={eager && index < columns} />
              </Link>
              <SaveButton slug={product.slug} name={product.name} />
              {note && <span className={`tag${product.available && sale ? " sale" : ""}`}>{note}</span>}
            </div>
            <div className="card-text">
              <h3 className="h4"><Link href={href}>{product.name}</Link></h3>
              {site.urdu[product.slug] && <p className="u" lang="ur" dir="rtl">{site.urdu[product.slug]}</p>}
              <Price price={product.min_price_paisa} maxPrice={product.max_price_paisa} compareAt={product.compare_at_paisa} />
              {product.available ? <QuickAdd slug={product.slug} name={product.name} choose={product.max_price_paisa > product.min_price_paisa} /> : <Link href={href} className="btn btn-outline">See details<span className="sr-only">: {product.name}</span></Link>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
