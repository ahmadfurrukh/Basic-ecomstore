"use client";

import type { CartOut } from "@commerce/sdk";
import { useState } from "react";

import { rupees } from "@/lib/format";

import { useCart } from "./cart-provider";
import { CloseIcon } from "./icons";

/** Every figure exactly as the API worked it out. Nothing here is calculated in the browser. */
export function Totals({ cart, deliveryKnown }: { cart: CartOut; deliveryKnown: boolean }) {
  return (
    <div className="summary-rows">
      <div>
        <span>Subtotal</span>
        <span>{rupees(cart.list_subtotal_paisa)}</span>
      </div>
      {cart.sale_discount_paisa > 0 && (
        <div className="discount">
          <span>Sale savings</span>
          <span>−{rupees(cart.sale_discount_paisa)}</span>
        </div>
      )}
      {cart.code_discount_paisa > 0 && (
        <div className="discount">
          <span>Code {cart.code}</span>
          <span>−{rupees(cart.code_discount_paisa)}</span>
        </div>
      )}
      <div>
        <span>Delivery</span>
        <span>{deliveryKnown ? (cart.shipping_paisa === 0 ? "Free" : rupees(cart.shipping_paisa)) : "Enter your city"}</span>
      </div>
      {cart.cod_fee_paisa > 0 && (
        <div>
          <span>Cash on delivery fee</span>
          <span>{rupees(cart.cod_fee_paisa)}</span>
        </div>
      )}
      <div className="total">
        <span>Total</span>
        <span>{rupees(cart.total_paisa)}</span>
      </div>
    </div>
  );
}

export function DiscountCode({ cart }: { cart: CartOut }) {
  const { update } = useCart();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function apply(value: string | null) {
    setBusy(true);
    setError("");
    const { cart: next, problem } = await update({ code: value });
    setBusy(false);
    if (problem) setError(problem.message);
    else if (value && next?.code_error) setError(next.code_error);
    else setCode("");
  }

  if (cart.code && !cart.code_error) {
    return (
      <div className="spread small">
        <span className="pill pill-ok">Code {cart.code} applied</span>
        <button type="button" className="icon-btn" aria-label="Remove code" disabled={busy} onClick={() => apply(null)}>
          <CloseIcon className="icon-sm" />
        </button>
      </div>
    );
  }
  return (
    <div className="stack" style={{ gap: 6 }}>
      {/* Not a <form>: on the checkout page this sits inside the order form, and forms can't nest. */}
      <div className="code-form">
        <input
          className="input"
          placeholder="Discount code"
          aria-label="Discount code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (code.trim()) void apply(code.trim().toUpperCase());
          }}
        />
        <button
          type="button"
          className="btn btn-outline"
          disabled={busy || !code.trim()}
          onClick={() => void apply(code.trim().toUpperCase())}
        >
          Apply
        </button>
      </div>
      {(error || cart.code_error) && <span className="field-error">{error || cart.code_error}</span>}
    </div>
  );
}
