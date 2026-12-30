"use client";

import Link from "next/link";

import { CartLine } from "@/components/cart-line";
import { useCart } from "@/components/cart-provider";
import { DiscountCode, Totals } from "@/components/order-summary";

export default function CartPage() {
  const { cart, ready } = useCart();

  if (!ready) {
    return (
      <main className="page">
        <div className="skeleton" style={{ height: 32, width: 200, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 120 }} />
      </main>
    );
  }

  if (!cart || cart.lines.length === 0) {
    return (
      <main className="page">
        <div className="empty">
          <h1>Your bag is empty</h1>
          <p className="muted">Nothing here yet.</p>
          <Link href="/products" className="btn">
            See everything
          </Link>
        </div>
      </main>
    );
  }

  const short = cart.lines.some((line) => !line.enough_stock);
  return (
    <main className="page">
      <div className="page-head">
        <h1>Your bag</h1>
      </div>
      <div className="layout-2">
        <section className="panel" aria-label="Items">
          {short && (
            <div className="alert alert-warn" style={{ marginBottom: 8 }}>
              Some items don&apos;t have enough stock for the quantity in your bag. Lower the quantity to check out.
            </div>
          )}
          {cart.lines.map((line) => (
            <CartLine key={line.variant_id} line={line} />
          ))}
        </section>
        <aside className="panel stack">
          <div className="panel-title" style={{ marginBottom: 0 }}>
            Order summary
          </div>
          <DiscountCode cart={cart} />
          <Totals cart={cart} deliveryKnown={Boolean(cart.city)} />
          <Link href="/checkout" className="btn btn-primary btn-block" aria-disabled={short}>
            Checkout
          </Link>
          <Link href="/products" className="link small" style={{ textAlign: "center" }}>
            Keep looking
          </Link>
        </aside>
      </div>
    </main>
  );
}
