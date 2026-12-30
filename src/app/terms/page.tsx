import type { Metadata } from "next";
import Link from "next/link";

import { Article } from "@/components/article";

export const metadata: Metadata = { title: "Terms", description: "The terms for ordering from us." };

export default function Terms() {
  return (
    <Article title="Terms">
      <h2>Orders</h2>
      <p>Your order is accepted once we have confirmed it with you. If an item is out of stock, we will tell you before sending the rest.</p>
      <h2>Prices</h2>
      <p>Prices are in Pakistani rupees. The total at checkout, including delivery, is what you pay.</p>
      <h2>Products</h2>
      <p>Colours can look slightly different on your screen. If what arrives is not as described, see our exchange policy.</p>
      <h2>Delivery and exchanges</h2>
      <p>
        See <Link href="/delivery">Delivery and payment</Link> and <Link href="/exchanges">Exchanges</Link>.
      </p>
      <h2>Questions</h2>
      <p>
        <Link href="/contact">Contact us</Link> and we will help.
      </p>
    </Article>
  );
}
