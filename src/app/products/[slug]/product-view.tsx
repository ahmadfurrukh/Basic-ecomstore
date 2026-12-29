"use client";

import type { PublicProduct, PublicVariant } from "@commerce/sdk";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { useCart } from "@/components/cart-provider";
import { CashIcon, CheckIcon, TruckIcon, WhatsAppIcon } from "@/components/icons";
import { Price, salePercent } from "@/components/price";
import { ProductImage } from "@/components/product-card";

const MAX_QUANTITY = 10;

function sameValues(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

function firstChoice(product: PublicProduct): PublicVariant | undefined {
  return product.variants.find((v) => v.availability !== "out") ?? product.variants[0];
}

export function ProductView({
  product,
  whatsapp,
  paymentMethods,
}: {
  product: PublicProduct;
  whatsapp: string | null;
  paymentMethods: string[];
}) {
  const router = useRouter();
  const { add, openDrawer } = useCart();
  // Pick by option (Size, Colour...) when the product has them; each variant's option_values follow product.options.
  const byOptions = product.options.length > 0 && product.variants.every((v) => v.option_values.length === product.options.length);
  const [selected, setSelected] = useState<string[]>(firstChoice(product)?.option_values ?? []);
  const [variantId, setVariantId] = useState(firstChoice(product)?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState<"add" | "buy" | null>(null);
  const [error, setError] = useState("");

  const variant = byOptions
    ? product.variants.find((v) => sameValues(v.option_values, selected))
    : product.variants.find((v) => v.id === variantId);

  const [activeImage, setActiveImage] = useState(() => {
    const index = product.images.findIndex((image) => image.id === variant?.image_media_id);
    return index >= 0 ? index : 0;
  });

  /** Whether choosing this value (keeping the others) leads to a variant that can be bought. */
  const isAvailable = useMemo(
    () => (optionIndex: number, value: string) => {
      const wanted = selected.map((current, i) => (i === optionIndex ? value : current));
      const match = product.variants.find((v) => sameValues(v.option_values, wanted));
      return Boolean(match && match.availability !== "out");
    },
    [product.variants, selected],
  );

  function showVariantImage(next: PublicVariant | undefined) {
    const index = product.images.findIndex((image) => image.id === next?.image_media_id);
    if (index >= 0) setActiveImage(index);
  }

  function choose(optionIndex: number, value: string) {
    const next = selected.map((current, i) => (i === optionIndex ? value : current));
    setSelected(next);
    setError("");
    showVariantImage(product.variants.find((v) => sameValues(v.option_values, next)));
  }

  function chooseVariant(next: PublicVariant) {
    setVariantId(next.id);
    setError("");
    showVariantImage(next);
  }

  async function addToCart(then: "drawer" | "checkout") {
    if (!variant) return;
    setBusy(then === "drawer" ? "add" : "buy");
    setError("");
    const { problem } = await add(variant.id, quantity);
    setBusy(null);
    if (problem) {
      setError(problem.message);
      return;
    }
    // The cart drawer opening is the confirmation.
    if (then === "checkout") router.push("/checkout");
    else openDrawer();
  }

  const image = product.images[activeImage];
  const soldOut = !variant || variant.availability === "out";
  const percent = variant ? salePercent(variant.price_paisa, variant.compare_at_paisa) : null;

  return (
    <div className="pdp">
      <div className="gallery">
        <div className="gallery-main">
          <ProductImage image={image ?? null} alt={product.name} sizes="(min-width: 900px) 55vw, 100vw" min={1200} priority />
        </div>
        {product.images.length > 1 && (
          <div className="thumbs">
            {product.images.map((thumb, index) => (
              <button
                key={thumb.id}
                type="button"
                className="thumb"
                aria-current={index === activeImage}
                aria-label={`Show image ${index + 1}`}
                onClick={() => setActiveImage(index)}
              >
                <ProductImage image={thumb} alt="" sizes="80px" min={200} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pdp-info">
        <div className="stack" style={{ gap: 10 }}>
          {product.brand && <span className="card-brand">{product.brand}</span>}
          <h1>{product.name}</h1>
          {variant && (
            <div className="row">
              <Price price={variant.price_paisa} compareAt={variant.compare_at_paisa} large />
              {percent !== null && percent > 0 && <span className="pill pill-sale">Save {percent}%</span>}
            </div>
          )}
          {product.short_description && <p className="muted">{product.short_description}</p>}
        </div>

        {byOptions &&
          product.options.map((option, optionIndex) => (
            <div key={option.name} className="option-group" role="group" aria-label={option.name}>
              <span className="field-label">
                {option.name}: <span style={{ color: "var(--ink)" }}>{selected[optionIndex]}</span>
              </span>
              <div className="option-values">
                {option.values.map((value) => {
                  const available = isAvailable(optionIndex, value);
                  return (
                    <button
                      key={value}
                      type="button"
                      className={`option-value${available ? "" : " unavailable"}`}
                      aria-pressed={selected[optionIndex] === value}
                      onClick={() => choose(optionIndex, value)}
                      title={available ? undefined : "Sold out"}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

        {!byOptions && product.variants.length > 1 && (
          <div className="option-group" role="group" aria-label="Options">
            <span className="field-label">Options</span>
            <div className="option-values">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`option-value${v.availability === "out" ? " unavailable" : ""}`}
                  aria-pressed={v.id === variantId}
                  onClick={() => chooseVariant(v)}
                >
                  {v.option_values.join(" / ") || v.sku || "Option"}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          {!variant ? (
            <span className="pill pill-muted">This combination isn&apos;t available</span>
          ) : variant.availability === "out" ? (
            <span className="pill pill-danger">Sold out</span>
          ) : variant.availability === "low" ? (
            <span className="pill pill-warn">Only a few left</span>
          ) : (
            <span className="pill pill-ok">
              <CheckIcon className="icon-sm" style={{ width: 14, height: 14 }} /> In stock
            </span>
          )}
        </div>

        <div className="row" style={{ alignItems: "stretch" }}>
          <div className="qty" aria-label="Quantity">
            <button type="button" aria-label="One fewer" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>
              −
            </button>
            <output aria-live="polite">{quantity}</output>
            <button
              type="button"
              aria-label="One more"
              disabled={quantity >= MAX_QUANTITY}
              onClick={() => setQuantity((q) => q + 1)}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="btn btn-dark btn-lg"
            style={{ flex: 1 }}
            disabled={soldOut || busy !== null}
            onClick={() => addToCart("drawer")}
          >
            {busy === "add" ? <span className="spinner" /> : soldOut ? "Sold out" : "Add to cart"}
          </button>
        </div>
        {!soldOut && (
          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            disabled={busy !== null}
            onClick={() => addToCart("checkout")}
          >
            {busy === "buy" ? <span className="spinner" /> : "Buy it now"}
          </button>
        )}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="stack small muted" style={{ gap: 8 }}>
          {paymentMethods.includes("cod") && (
            <span className="row" style={{ gap: 8 }}>
              <CashIcon className="icon-sm" /> Cash on delivery available
            </span>
          )}
          <span className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
            <TruckIcon className="icon-sm" /> Delivery charges shown at checkout for your city
          </span>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="row" style={{ gap: 8, color: "var(--ink)" }}>
              <WhatsAppIcon className="icon-sm" /> Questions? Ask us on WhatsApp
            </a>
          )}
        </div>

        <div>
          {product.description && (
            <details className="disclosure" open>
              <summary>Description</summary>
              {/* Sanitised by the API before it was stored, so it's safe to render as HTML. */}
              <div className="prose" dangerouslySetInnerHTML={{ __html: product.description }} />
            </details>
          )}
          {(variant?.sku || product.product_type) && (
            <details className="disclosure">
              <summary>Details</summary>
              <div className="small muted stack" style={{ gap: 4 }}>
                {product.product_type && <span>Type: {product.product_type}</span>}
                {variant?.sku && <span>SKU: {variant.sku}</span>}
              </div>
            </details>
          )}
          <details className="disclosure">
            <summary>Delivery &amp; payment</summary>
            <div className="small muted stack" style={{ gap: 6 }}>
              <span>We deliver across Pakistan. The delivery charge for your city is shown at checkout before you order.</span>
              {paymentMethods.includes("cod") && <span>Pay in cash when your order arrives.</span>}
              {paymentMethods.includes("manual_transfer") && (
                <span>Or pay by bank or wallet transfer: details are shown once you place the order.</span>
              )}
              <span>Every order gets a tracking link so you can follow it to your door.</span>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
