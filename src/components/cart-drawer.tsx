"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { rupees } from "@/lib/format";

import { CartLine } from "./cart-line";
import { useCart } from "./cart-provider";
import { CloseIcon } from "./icons";
import { useDialog } from "./use-dialog";

export function CartDrawer() {
  const { cart, drawerOpen, closeDrawer } = useCart();
  const pathname = usePathname();
  const dialog = useDialog(drawerOpen, closeDrawer);

  useEffect(() => {
    closeDrawer();
    // Only when the page changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const lines = cart?.lines ?? [];
  return (
    <dialog className="side" aria-label="Your bag" {...dialog}>
      <div className="side-head">
        <h2 className="d3">Your bag</h2>
        <button type="button" className="iconbtn" onClick={closeDrawer} aria-label="Close bag"><CloseIcon /></button>
      </div>
      {lines.length === 0 ? (
        <div className="side-body empty">
          <p className="lead">Nothing here yet.</p>
          <Link href="/products" className="btn" onClick={closeDrawer}>See everything</Link>
        </div>
      ) : (
        <>
          <div className="side-body">{lines.map((line) => <CartLine key={line.variant_id} line={line} onNavigate={closeDrawer} />)}</div>
          <div className="side-foot">
            <div className="spread"><span>Items</span><strong>{rupees(cart!.subtotal_paisa)}</strong></div>
            <p className="small muted">Delivery is added at checkout, once you enter your city.</p>
            <Link href="/checkout" className="btn btn-primary btn-block" onClick={closeDrawer}>Check out</Link>
            <Link href="/cart" className="btn btn-outline btn-block" onClick={closeDrawer}>Open bag</Link>
          </div>
        </>
      )}
    </dialog>
  );
}
