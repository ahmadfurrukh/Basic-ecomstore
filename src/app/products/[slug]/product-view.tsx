"use client";

import type { PublicProduct, PublicVariant } from "@commerce/sdk";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { useCart } from "@/components/cart-provider";
import { Price } from "@/components/price";
import { rupees } from "@/lib/format";
import { site } from "@/site.config";

import { Gallery } from "./gallery";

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

  // The small bar at the bottom of a phone shows whenever the main button is off the screen.
  const main = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setBar(!entry.isIntersecting));
    if (main.current) seen.observe(main.current);
    return () => seen.disconnect();
  }, []);

  const soldOut = !variant || variant.availability === "out";
  const materials = site.materials.filter((m) => product.tags.includes(m.tag));
  const stock = !variant
    ? "This combination isn't available"
    : { in_stock: "In stock", low: "Only a few left", out: "Sold out for now" }[variant.availability];

  return (
    <div className="pdp">
      <Gallery images={product.images} name={product.name} active={activeImage} onPick={setActiveImage} />
      <div className="buy">
        <div className="buy-in">
          <p className="kick">
            {materials.map((m) => <Link key={m.tag} href={`/products?tag=${m.tag}`}>{m.name}</Link>)}
            {materials[0] && <span className="urdu" lang="ur" dir="rtl">{materials[0].urdu}</span>}
            {product.brand && <span>{product.brand}</span>}
          </p>
          <h1>{product.name}</h1>
          {variant && (
            <div className="big-price">
              <Price price={variant.price_paisa} compareAt={variant.compare_at_paisa} />
            </div>
          )}
          {product.short_description && <p className="lead gap">{product.short_description}</p>}

          {byOptions &&
            product.options.map((option, optionIndex) => (
              <div key={option.name} className="option-group" role="group" aria-label={option.name}>
                <span className="field-label">{option.name}: {selected[optionIndex]}</span>
                <div className="option-values">
                  {option.values.map((value) => {
                    const available = isAvailable(optionIndex, value);
                    return (
                      <button key={value} type="button" className={`option-value${available ? "" : " unavailable"}`} aria-pressed={selected[optionIndex] === value} onClick={() => choose(optionIndex, value)}>
                        {value}
                        {!available && <span className="sr-only">, sold out</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

          {!byOptions && product.variants.length > 1 && (
            <div className="option-group" role="group" aria-label="Options">
              <span className="field-label">Choose one</span>
              <div className="option-values">
                {product.variants.map((v) => (
                  <button key={v.id} type="button" className={`option-value${v.availability === "out" ? " unavailable" : ""}`} aria-pressed={v.id === variantId} onClick={() => chooseVariant(v)}>
                    {v.option_values.join(" / ") || v.sku || "Option"}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={main} className="buyrow">
            {!soldOut && (
              <div className="qty" role="group" aria-label="Quantity">
                <button type="button" aria-label="One fewer" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>−</button>
                <output aria-live="polite">{quantity}</output>
                <button type="button" aria-label="One more" disabled={quantity >= MAX_QUANTITY} onClick={() => setQuantity((q) => q + 1)}>+</button>
              </div>
            )}
            <button type="button" className="btn btn-primary" disabled={soldOut || busy !== null} onClick={() => addToCart("drawer")}>
              {busy === "add" ? "Adding…" : soldOut ? "Sold out" : "Add to bag"}
            </button>
          </div>
          {!soldOut && (
            <button type="button" className="btn btn-block" style={{ marginTop: 8 }} disabled={busy !== null} onClick={() => addToCart("checkout")}>
              {busy === "buy" ? "One moment…" : "Buy now"}
            </button>
          )}
          {error && <div className="alert alert-error gap" role="alert">{error}</div>}
          <p className="gap" style={{ fontWeight: 500 }}>{stock}</p>
          <p className="muted">
            {paymentMethods.includes("cod") && "Cash on delivery available. "}
            Enter your city at checkout to see the delivery charge before you order.
          </p>
          {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="textbtn"><span>Ask about this on WhatsApp</span></a>}
        </div>
      </div>
      <div className="buybar" hidden={!bar || soldOut}>
        {variant && <strong>{rupees(variant.price_paisa)}</strong>}
        <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={() => addToCart("drawer")}>Add to bag</button>
      </div>
    </div>
  );
}
