/**
 * Storefront content that isn't commerce data, so it isn't in the API. Change these per client.
 * Everything else (store name, contact details, products, prices, payment methods) comes from the dashboard.
 */
export const site = {
  /** The store name shown on this site. Leave empty to use the one set in the dashboard, which emails always use. */
  name: "Legacy Living Co",
  /** One line under the store name, in the hero and the page titles. */
  tagline: "Home decor, delivered across Pakistan.",
  /** The thin bar at the very top. Leave empty to hide it. */
  announcement: "Cash on delivery available",
  hero: {
    title: "For the corner you keep meaning to fill",
    body: "Pieces for shelves, walls and tabletops. Order from your phone and pay in cash when they reach your door.",
    cta: { label: "Shop all decor", href: "/products" },
  },
  /**
   * Home page sections, each a product tag set in the dashboard. A section with no live products is hidden.
   * Tags are free text in the dashboard: these are just the ones this storefront gives a meaning to.
   */
  sections: [
    { tag: "featured", title: "Featured", subtitle: "Pieces we'd put up first" },
    { tag: "best-seller", title: "Best sellers", subtitle: "Ordered most often" },
  ],
  /** Shown as small badges on product cards when a product has the tag. */
  badges: { new: "New", "best-seller": "Best seller", featured: "Featured" } as Record<string, string>,
  promises: [
    { title: "Cash on delivery", body: "Pay when your order arrives." },
    { title: "Delivery cost up front", body: "See the charge for your city before you order." },
    { title: "Track every order", body: "Follow it from packing to your door." },
  ],
};
