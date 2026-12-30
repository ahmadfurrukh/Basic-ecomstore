import type { Metadata } from "next";

import { Article } from "@/components/article";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "About us", description: site.tagline };

export default function About() {
  return (
    <Article title={`About ${site.name}`}>
      <p>
        {site.name} is an online kitchenware shop in Pakistan. We keep a small range of things people use every day: karahi, tawa,
        chakla belan, masala boxes, jars and chai cups.
      </p>
      <p>You order online, we call to confirm, and you pay in cash when your parcel arrives.</p>
    </Article>
  );
}
