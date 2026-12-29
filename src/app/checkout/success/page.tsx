"use client";

import type { OrderConfirmation } from "@commerce/sdk";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { CheckIcon } from "@/components/icons";
import { LAST_ORDER_KEY } from "@/lib/account";
import { label, rupees } from "@/lib/format";

type Saved = OrderConfirmation & { email?: string };

function Confirmation() {
  const number = useSearchParams().get("order") ?? "";
  const [order, setOrder] = useState<Saved | null | undefined>(undefined);

  useEffect(() => {
    let saved: Saved | null = null;
    try {
      saved = JSON.parse(window.sessionStorage.getItem(LAST_ORDER_KEY) ?? "null");
    } catch {
      saved = null;
    }
    // Reading this tab's saved confirmation once is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrder(saved && saved.number === number ? saved : null);
  }, [number]);

  if (order === undefined) return <div className="skeleton" style={{ height: 240, maxWidth: 640, margin: "0 auto" }} />;

  return (
    <div className="panel stack" style={{ maxWidth: 640, margin: "0 auto", alignItems: "center", textAlign: "center", padding: 32 }}>
      <div className="success-mark">
        <CheckIcon />
      </div>
      <h1 style={{ fontSize: "1.8rem" }}>Thank you for your order!</h1>
      <p className="muted">
        Your order number is <strong style={{ color: "var(--ink)" }}>{number}</strong>.
        {order?.email ? ` We've emailed a confirmation to ${order.email}.` : " Keep it handy to track your order."}
      </p>

      {order && (
        <div className="summary-rows" style={{ width: "100%", textAlign: "left" }}>
          <div>
            <span>Payment</span>
            <span>{label(order.payment_method)}</span>
          </div>
          <div className="total">
            <span>Total</span>
            <span>{rupees(order.total_paisa)}</span>
          </div>
        </div>
      )}

      {order?.payment_method === "cod" && (
        <div className="alert alert-info" style={{ width: "100%", textAlign: "left" }}>
          We&apos;ll call you to confirm before we send it. Please keep {rupees(order.total_paisa)} ready in cash when it arrives.
        </div>
      )}

      {order?.manual_transfer_instructions && (
        <div className="alert alert-warn stack" style={{ width: "100%", textAlign: "left", gap: 6 }}>
          <strong>How to pay</strong>
          <p className="pre">{order.manual_transfer_instructions}</p>
          <span>
            Please use <strong>{order.number}</strong> as the payment reference. We&apos;ll send your order once the payment
            is confirmed.
          </span>
        </div>
      )}

      <div className="row" style={{ justifyContent: "center" }}>
        <Link
          href={order ? `/track?token=${encodeURIComponent(order.tracking_token)}` : `/track?number=${encodeURIComponent(number)}`}
          className="btn btn-primary"
        >
          Track your order
        </Link>
        <Link href="/products" className="btn btn-outline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <main className="page container">
      <Suspense>
        <Confirmation />
      </Suspense>
    </main>
  );
}
