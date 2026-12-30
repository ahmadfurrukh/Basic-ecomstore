/**
 * The shop's words and pictures. Everything that sells comes from the dashboard: products, prices, stock, categories,
 * payment methods, delivery charges and contact details are never written here.
 *
 * Tags are set on products in the dashboard. A block on the site whose tag has no live product hides itself.
 */
export const site = {
  /** Used in links, search results and shares. Set NEXT_PUBLIC_SITE_URL once you have a domain. */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3201")
  ).replace(/\/$/, ""),
  /** Only used while the dashboard cannot be reached. */
  name: "Chulha Corner",
  tagline: "Kitchenware for Pakistani homes",
  description: "Karahi, tawa, chakla belan, masala boxes and jars, delivered across Pakistan.",
  /** The thin bar at the very top. Leave empty to hide it. */
  announcement: "See your delivery charge before you order.",
  exchangeDays: 7,
  hero: {
    title: "Good tools, kept by the stove",
    body: "Cookware, boards and jars for the way Pakistan cooks every day.",
    cta: { label: "Shop the kitchen", href: "/products" },
    second: { label: "Find by material", href: "/#materials" },
    image: "/img/wall.jpg",
    imageAlt: "Clay jug, a glass bottle holding a branch of red leaves, and wooden spoons on a kitchen counter",
  },
  /** Shop by material. Each one is a product tag. */
  materials: [
    { tag: "iron", name: "Iron", urdu: "لوہا", body: "Karahi and tawa that take high heat and get better with use.", image: "/img/iron.jpg", focus: "78% 50%" },
    { tag: "clay", name: "Clay", urdu: "مٹی", body: "Cups for doodh patti the old way.", image: "/img/plates.jpg", focus: "100% 50%" },
    { tag: "wood", name: "Wood", urdu: "لکڑی", body: "Boards, chakla belan and spoons that are gentle on pans and hands.", image: "/img/wood.jpg", focus: "42% 100%" },
    { tag: "glass", name: "Glass", urdu: "کانچ", body: "Jars and bottles that show you what is running low.", image: "/img/jars.jpg", focus: "50% 50%" },
    { tag: "steel", name: "Steel", urdu: "اسٹیل", body: "Graters, bottles and strainers that rinse clean.", image: "", focus: "" },
    { tag: "silicone", name: "Silicone", urdu: "سلیکون", body: "Soft tools for non-stick pans.", image: "", focus: "" },
    { tag: "plastic", name: "Plastic", urdu: "پلاسٹک", body: "Light pieces for quick jobs.", image: "", focus: "" },
  ],
  /** Two picture links on the home page. Each one is a product tag. */
  stories: [
    { tag: "first-kitchen", name: "A first kitchen", body: "The pieces to buy first when the cupboards are empty.", image: "/img/still.jpg", imageAlt: "Glass jar of chickpeas, white bottle and stacked clay bowls on a stone table" },
    { tag: "chai-at-five", name: "Chai at five", body: "Clay cups and the small things around them.", image: "/img/chai.jpg", imageAlt: "Chai in a ribbed clay cup with ginger and cardamom" },
  ],
  care: {
    title: "Iron gets better the more you use it",
    body: "Rinse it warm, dry it straight away, wipe on a thin coat of oil. Do that and a tawa will turn darker and smoother every year.",
    image: "/img/tawa.jpg",
    imageAlt: "Roti puffing up on a hot iron tawa",
  },
  /** Other tags that have a heading of their own on /products?tag=... */
  tags: { featured: "Start with these", "best-seller": "Best sellers", new: "New in" } as Record<string, string>,
  /** Small labels on product photos, by tag. */
  badges: { new: "New", "best-seller": "Best seller" } as Record<string, string>,
};

/** The heading, line and Urdu name for a tag, wherever it is defined above. */
export function tagInfo(tag?: string): { name: string; body?: string; urdu?: string } | null {
  if (!tag) return null;
  const material = site.materials.find((m) => m.tag === tag);
  if (material) return material;
  const story = site.stories.find((s) => s.tag === tag);
  if (story) return story;
  return site.tags[tag] ? { name: site.tags[tag] } : null;
}
