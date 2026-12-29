"use client";

import type { CartLineOut } from "@commerce/sdk";
import Link from "next/link";
import { useState } from "react";

import { rupees } from "@/lib/format";

import { useCart } from "./cart-provider";
import { TrashIcon } from "./icons";
import { ProductImage } from "./product-card";

export function CartLine({ line, onNavigate }: { line: CartLineOut; onNavigate?: () => void }) {
  const { images, setQuantity, notify } = useCart();
  const [busy, setBusy] = useState(false);

  async function change(quantity: number) {
    setBusy(true);
    const { problem } = await setQuantity(line.variant_id, quantity);
    setBusy(false);
    if (problem) notify(problem.message);
  }

  const reduced = line.list_price_paisa > line.unit_price_paisa;
  return (
    <div className="cart-line">
      <Link href={`/products/${line.product_slug}`} className="cart-line-media" onClick={onNavigate}>
        <ProductImage image={images[line.variant_id] ?? null} alt={line.product_name} sizes="84px" min={200} />
      </Link>
      <div className="cart-line-body">
        <div className="spread" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
          <Link href={`/products/${line.product_slug}`} className="cart-line-title" onClick={onNavigate}>
            {line.product_name}
          </Link>
          <strong style={{ whiteSpace: "nowrap" }}>{rupees(line.line_total_paisa)}</strong>
        </div>
        {line.option_values.length > 0 && <span className="small muted">{line.option_values.join(" / ")}</span>}
        <span className="small muted">
          {rupees(line.unit_price_paisa)} each
          {reduced && (
            <>
              {" "}
              <s>{rupees(line.list_price_paisa)}</s>
            </>
          )}
        </span>
        {!line.enough_stock && <span className="pill pill-warn" style={{ alignSelf: "flex-start" }}>Not enough stock for this quantity</span>}
        <div className="spread" style={{ marginTop: 4 }}>
          <div className="qty qty-sm" aria-busy={busy}>
            <button type="button" aria-label="One fewer" disabled={busy} onClick={() => change(line.quantity - 1)}>
              −
            </button>
            <output aria-live="polite">{line.quantity}</output>
            <button type="button" aria-label="One more" disabled={busy} onClick={() => change(line.quantity + 1)}>
              +
            </button>
          </div>
          <button type="button" className="icon-btn" aria-label={`Remove ${line.product_name}`} disabled={busy} onClick={() => change(0)}>
            <TrashIcon className="icon-sm" />
          </button>
        </div>
      </div>
    </div>
  );
}
