import type { Metadata } from "next";
import Link from "next/link";

import { Article } from "@/components/article";
import { loadStore } from "@/lib/server";

export const metadata: Metadata = { title: "Delivery and payment", description: "How delivery charges work and how to pay." };

export default async function Delivery() {
  const methods = (await loadStore())?.payment_methods ?? [];
  return (
    <Article title="Delivery and payment">
      <h2>What delivery costs</h2>
      <p>Enter your city at checkout. You see the exact charge, and the full total, before you place the order.</p>
      <h2>How you pay</h2>
      {methods.includes("cod") && <p>Pay the rider in cash when your parcel arrives.</p>}
      {methods.includes("manual_transfer") && (
        <p>You can also pay by bank or wallet transfer. Checkout shows the account details. We send the order once the payment is confirmed.</p>
      )}
      <h2>Before we send it</h2>
      <p>We call the mobile number on your order to confirm it. If we cannot reach you, we may cancel the order.</p>
      <h2>Where it is</h2>
      <p>
        <Link href="/track">Track your order</Link> with your order number and mobile number at any time.
      </p>
    </Article>
  );
}
