"use client";

import { getPublicProduct } from "@commerce/sdk";
import { useState } from "react";

import { useCart } from "./cart-provider";

/** Adds every product of a set to the bag, one of each. */
export function AddSet({ slugs, name }: { slugs: string[]; name: string }) {
  const { add, openDrawer, notify } = useCart();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    let failed = "";
    for (const slug of slugs) {
      const { data } = await getPublicProduct({ path: { slug } });
      const { problem } = data?.variants.length ? await add(data.variants[0].id, 1) : { problem: { message: "We couldn't add one of the items. Please try again." } };
      if (problem) failed = problem.message;
    }
    if (failed) notify(failed);
    openDrawer();
    setBusy(false);
  }

  return (
    <button type="button" className="btn btn-primary" disabled={busy} onClick={onClick}>
      <span>{busy ? "Adding…" : "Add set to bag"}<span className="sr-only">: {name}</span></span>
    </button>
  );
}
