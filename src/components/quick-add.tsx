"use client";

import { getPublicProduct } from "@commerce/sdk";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useCart } from "./cart-provider";

/** Adds a product straight from its card. Products with sizes or colours open their page to choose one. */
export function QuickAdd({ slug, name, choose }: { slug: string; name: string; choose?: boolean }) {
  const router = useRouter();
  const { add, openDrawer, notify } = useCart();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    const { data } = await getPublicProduct({ path: { slug } });
    if (!data) notify("We couldn't add that. Please try again.");
    else if (data.variants.length !== 1) router.push(`/products/${slug}`);
    else {
      const { problem } = await add(data.variants[0].id, 1);
      if (problem) notify(problem.message);
      else openDrawer();
    }
    setBusy(false);
  }

  return (
    <button type="button" className="btn btn-outline" disabled={busy} onClick={onClick}>
      <span>{busy ? "Adding…" : choose ? "Choose one" : "Add to bag"}<span className="sr-only">: {name}</span></span>
    </button>
  );
}
