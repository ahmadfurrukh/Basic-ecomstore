/**
 * Storefront content that isn't commerce data, so it isn't in the API. Change these per client.
 * Everything else (contact details, products, prices, payment methods) comes from the dashboard.
 */
export const site = {
  /** The store name shown on this site. Leave empty to use the one set in the dashboard, which emails always use. */
  name: "Legacy Living Co",
  /** One line under the store name, in the page titles. */
  tagline: "Home decor, delivered across Pakistan.",
  /** The line under the hero: a seasonal offer, for example. Leave empty to hide it. */
  announcement: "Cash on delivery available. Pay when your order arrives.",
  hero: {
    eyebrow: "New collection",
    title: "The beauty of home",
    body: "Wall clocks, Islamic wall art and warm lighting, chosen for the rooms your family lives in.",
    cta: { label: "Explore", href: "/products" },
  },
  /**
   * The three panels under the hero. Once the dashboard has top-level categories, the first three replace these,
   * with their own photos.
   */
  ranges: [
    { title: "Wall clocks", href: "/search?q=clock" },
    { title: "Islamic wall art", href: "/search?q=wall+art" },
    { title: "Wall lights", href: "/search?q=light" },
  ],
  banner: {
    eyebrow: "New arrivals",
    title: "Something new for your living room",
    cta: { label: "Shop new", href: "/products?sort=newest" },
  },
  room: {
    title: "Made to finish the room",
    subtitle: "Start with one wall",
    body: "A clock, a piece of calligraphy or a soft light can change how a whole room feels.",
    cta: { label: "Find more", href: "/products" },
  },
  /** The product tag shown on the home page. Until a live product has it, the newest products are shown instead. */
  bestSellers: { tag: "best-seller", title: "Shop best sellers", fallbackTitle: "Shop new arrivals" },
  /** Titles for /products?tag=... pages. */
  sections: [
    { tag: "featured", title: "Featured" },
    { tag: "best-seller", title: "Best sellers" },
  ],
  /** Shown as small badges on product cards when a product has the tag. */
  badges: { new: "New", "best-seller": "Best seller", featured: "Featured" } as Record<string, string>,
  promises: [
    { icon: "wallet", title: "Cash on delivery", body: "Pay in cash when your order reaches your door." },
    { icon: "shipping", title: "Delivery cost up front", body: "See the charge for your city before you place the order." },
    { icon: "clock", title: "Track every order", body: "Follow your parcel from packing to your door." },
  ],
  /** Full profile links. An empty one is hidden. */
  social: { facebook: "", instagram: "" },
};
