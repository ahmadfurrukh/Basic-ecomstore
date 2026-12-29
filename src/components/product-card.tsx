import type { PublicImage, PublicProductSummary } from "@commerce/sdk";
import Link from "next/link";

import { imageUrl, srcSet } from "@/lib/format";
import { site } from "@/site.config";

import { Price, salePercent } from "./price";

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

export function ProductCard({ product, priority }: { product: PublicProductSummary; priority?: boolean }) {
  const percent = salePercent(product.min_price_paisa, product.compare_at_paisa);
  const badges = product.tags.filter((tag) => site.badges[tag]).slice(0, 1);
  return (
    <Link href={`/products/${product.slug}`} className={`card${product.available ? "" : " sold-out"}`}>
      <div className="card-media">
        <ProductImage
          image={product.image}
          alt={product.name}
          sizes="(min-width: 1100px) 25vw, (min-width: 768px) 33vw, 50vw"
          priority={priority}
        />
        <div className="card-badges">
          {!product.available && <span className="pill pill-dark">Sold out</span>}
          {product.available && percent !== null && percent > 0 && <span className="pill pill-sale">-{percent}%</span>}
          {product.available && badges.map((tag) => <span key={tag} className="pill">{site.badges[tag]}</span>)}
        </div>
      </div>
      <div className="card-body">
        {product.brand && <span className="card-brand">{product.brand}</span>}
        <span className="card-title">{product.name}</span>
        <Price price={product.min_price_paisa} maxPrice={product.max_price_paisa} compareAt={product.compare_at_paisa} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="card-cart" src="/design/cart.svg" alt="" width={40} height={40} />
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: PublicProductSummary[] }) {
  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={index < 4} />
      ))}
    </div>
  );
}
