"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { rupees } from "@/lib/format";

import { CartLine } from "./cart-line";
import { useCart } from "./cart-provider";
import { BagIcon, CloseIcon } from "./icons";

export function CartButton() {
  const { count, openDrawer } = useCart();
  return (
    <button type="button" className="icon-btn cart-btn" onClick={openDrawer} aria-label={`Cart, ${count} items`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/design/bag.svg" alt="" width={18} height={16} />
      {count > 0 && <span className="cart-count">{count > 99 ? "99+" : count}</span>}
    </button>
  );
}

export function CartDrawer() {
  const { cart, drawerOpen, closeDrawer } = useCart();
  const pathname = usePathname();

  // Close when the page changes, and with Escape.
  useEffect(() => {
    closeDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;
  const lines = cart?.lines ?? [];
  return (
    <>
      <div className="overlay" onClick={closeDrawer} />
      <aside className="drawer drawer-right" role="dialog" aria-modal="true" aria-label="Your cart">
        <div className="drawer-head">
          <h2 style={{ fontSize: "1.25rem" }}>Your cart</h2>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Close cart">
            <CloseIcon />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="empty">
            <BagIcon />
            <p className="muted">Your cart is empty.</p>
            <Link href="/products" className="btn btn-dark" onClick={closeDrawer}>
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              {lines.map((line) => (
                <CartLine key={line.variant_id} line={line} onNavigate={closeDrawer} />
              ))}
            </div>
            <div className="drawer-foot">
              <div className="spread">
                <span>Subtotal</span>
                <strong>{rupees(cart!.subtotal_paisa)}</strong>
              </div>
              <p className="small muted">Delivery and any discount code are worked out at checkout.</p>
              <Link href="/checkout" className="btn btn-primary btn-block btn-lg" onClick={closeDrawer}>
                Checkout
              </Link>
              <Link href="/cart" className="btn btn-outline btn-block" onClick={closeDrawer}>
                View cart
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
