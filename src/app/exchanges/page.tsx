import type { Metadata } from "next";
import Link from "next/link";

import { Article } from "@/components/article";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "Exchanges", description: "How to exchange an item." };

export default function Exchanges() {
  const { exchangeDays } = site;
  return (
    <Article title="Exchanges">
      <h2>Changed your mind</h2>
      <p>
        You can exchange an item within {exchangeDays} days of delivery if it is unused and in its original packaging.
      </p>
      <h2>Broken, faulty or wrong item</h2>
      <p>
        Tell us within {exchangeDays} days and send a photo of the item and its packaging. We will replace it or return what you paid
        for it.
      </p>
      <h2>How to ask</h2>
      <p>
        <Link href="/contact">Contact us</Link> with your order number and what went wrong. We will tell you what to do next.
      </p>
    </Article>
  );
}
