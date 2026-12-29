/**
 * Storefront content that isn't commerce data, so it isn't in the API. Change these per client.
 * Everything else (store name, contact details, products, prices, payment methods) comes from the dashboard.
 */
export const site = {
  /** One line under the store name, in the hero and the page titles. */
  tagline: "Thoughtfully made, delivered across Pakistan.",
  /** The thin bar at the very top. Leave empty to hide it. */
  announcement: "Cash on delivery available nationwide",
  hero: {
    eyebrow: "New season",
    title: "Made for everyday elegance",
    body: "Discover pieces our customers come back for, with easy cash on delivery and order tracking from checkout to your door.",
    cta: { label: "Shop the collection", href: "/products" },
  },
  /**
   * Home page sections, each a product tag set in the dashboard. A section with no live products is hidden.
   * Tags are free text in the dashboard: these are just the ones this storefront gives a meaning to.
   */
  sections: [
    { tag: "featured", title: "Featured", subtitle: "Hand-picked by our team" },
    { tag: "best-seller", title: "Best sellers", subtitle: "What everyone's ordering" },
  ],
  /** Shown as small badges on product cards when a product has the tag. */
  badges: { new: "New", "best-seller": "Best seller", featured: "Featured" } as Record<string, string>,
  promises: [
    { title: "Cash on delivery", body: "Pay when your order arrives." },
    { title: "Nationwide delivery", body: "Shipped to every major city." },
    { title: "Track every order", body: "Follow it from packing to your door." },
  ],
};
