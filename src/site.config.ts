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
  description: "Choppers, lunch boxes, air fryer liners, tawa and more kitchen tools, delivered across Pakistan.",
  /** The thin bar at the very top. Leave empty to hide it. */
  announcement: "Cash on delivery across Pakistan",
  exchangeDays: 7,
  /** The shop name in Urdu, beside the logo. */
  urduName: "چولہا کارنر",
  /** The large banners at the top. Each links to a list or a product. */
  hero: [
    { tone: "s1", urdu: "افطار کی تیاری", title: "Samosay ready before Maghrib", body: "Shapers, oil brushes and air fryer paper for a faster iftar kitchen.", cta: "Shop for Ramadan", href: "/products?tag=ramadan", image: "/img/b-samosa.jpg", alt: "Samosay in a basket with chutney and lemon" },
    { tone: "s2", urdu: "لوہے کی کڑاہی", title: "Iron karahi, straight from stove to table", body: "Iron holds its heat while you fry the masala.", cta: "See the karahi", href: "/products/iron-karahi-with-two-handles", image: "/img/b-curry.jpg", alt: "Chicken salan cooking in a wide karahi" },
    { tone: "s3", urdu: "بغیر بجلی", title: "Chop onions without electricity", body: "Press the lid a few times for salad, more for chutney.", cta: "See the chopper", href: "/products/hand-press-chopper-1-5-litre", image: "/img/chopper.jpg", alt: "Hand pressing a chopper full of green herbs" },
  ],
  /** The six categories with a picture on the home page, in order, with their Urdu names. The names and photos come from the dashboard. */
  tiles: [
    { slug: "cookware", urdu: "کڑاہی اور توا" },
    { slug: "food-preparation", urdu: "کٹائی اور تیاری" },
    { slug: "organisation", urdu: "مصالحہ اور جار" },
    { slug: "baking", urdu: "ایئر فرائر اور بیکنگ" },
    { slug: "dining-and-serving", urdu: "لنچ اور چائے" },
    { slug: "utensils", urdu: "چمچ" },
  ],
  /** Products in "Start with these", by the last part of their web address. */
  picks: ["hand-press-chopper-1-5-litre", "lunch-box-with-insulated-bag", "iron-karahi-with-two-handles", "glass-oil-spray-bottles-set-of-2", "iron-roti-tawa", "masala-box-set-of-2", "rechargeable-usb-juicer", "air-fryer-paper-liners-pack-of-100"],
  /** Products that work together. A set shows only when every product in it is live. */
  sets: [
    { name: "Roti set", text: "Roll it, then puff it. Tawa, chakla and belan.", items: ["iron-roti-tawa", "wooden-chakla-belan-set"] },
    { name: "Iftar frying set", text: "Shape samosay, brush the oil, use less of it.", items: ["samosa-and-kabab-kit", "silicone-spatula-and-oil-brush-set", "glass-oil-spray-bottles-set-of-2"] },
    { name: "Salad and salan set", text: "Slice on the board, finish in the chopper.", items: ["hand-press-chopper-1-5-litre", "wooden-chopping-board"] },
    { name: "School lunch set", text: "A box, a bag and shapes for the sandwiches.", items: ["lunch-box-with-insulated-bag", "food-shape-cutters-set-of-8"] },
  ],
  /** Urdu names under the product names, by the last part of the product's web address. */
  urdu: {"iron-karahi-with-two-handles": "لوہے کی کڑاہی", "iron-roti-tawa": "لوہے کا توا", "masala-box-set-of-2": "مصالحہ باکس", "chai-set-6-clay-cups-and-3-strainers": "چائے سیٹ", "wooden-chopping-board": "لکڑی کا چاپنگ بورڈ", "wooden-chakla-belan-set": "چکلا بیلن", "airtight-pantry-jars-set-of-4": "اناج کے جار", "silicone-utensil-set-12-pieces": "سلیکون چمچ سیٹ", "hand-press-chopper-1-5-litre": "ہینڈ چوپر", "rechargeable-usb-juicer": "ریچارج ایبل جوسر", "sink-organiser-set": "سنک آرگنائزر", "bamboo-spatulas-with-steel-holder": "بانس کے چمچ", "grater-and-peeler-set": "گریٹر اور پیلر", "non-stick-pan-with-glass-lid": "نان اسٹک پین", "spice-jars-set-of-8": "مصالحہ جار", "glass-oil-spray-bottles-set-of-2": "آئل اسپرے بوتل", "baking-starter-set": "بیکنگ سیٹ", "samosa-and-kabab-kit": "سموسہ اور کباب کٹ", "lunch-box-with-insulated-bag": "لنچ باکس اور بیگ", "insulated-steel-bottle": "اسٹیل کی بوتل", "air-fryer-paper-liners-pack-of-100": "ایئر فرائر پیپر", "silicone-air-fryer-liner": "سلیکون ایئر فرائر لائنر", "digital-kitchen-scale": "ڈیجیٹل کچن اسکیل", "silicone-spatula-and-oil-brush-set": "اسپیچولا اور آئل برش", "multi-blade-vegetable-cutter": "سبزی کٹر", "rotary-cheese-grater": "گھومنے والا گریٹر", "silicone-chocolate-moulds-set-of-2": "چاکلیٹ مولڈ", "food-shape-cutters-set-of-8": "شیپ کٹر", "fried-egg-shape-rings-set-of-4": "انڈا رنگ", "burger-patty-press": "برگر پریس", "silicone-ice-cube-tray": "آئس کیوب ٹرے"} as Record<string, string>,
  /** Words offered under the search box. */
  searches: ["Chopper", "Air fryer", "Tawa", "Lunch box", "Grater"],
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
  care: {
    title: "A tawa gets better every year you use it",
    body: "Rinse it warm, dry it straight away and wipe on a little oil. The iron turns darker and smoother.",
    image: "/img/b-paratha.jpg",
    imageAlt: "Parathas browning on a hot tawa",
  },
  /** Other tags that have a heading of their own on /products?tag=... */
  tags: { trending: "Trending now", ramadan: "Ready for Ramadan", featured: "Everyday favourites", "first-kitchen": "A first kitchen", "chai-at-five": "Chai at five", "best-seller": "Best sellers", new: "New in" } as Record<string, string>,
  /** Small labels on product photos, by tag. */
  badges: { new: "New", "best-seller": "Best seller", trending: "Trending" } as Record<string, string>,
};

/** The heading, line and Urdu name for a tag, wherever it is defined above. */
export function tagInfo(tag?: string): { name: string; body?: string; urdu?: string } | null {
  if (!tag) return null;
  const material = site.materials.find((m) => m.tag === tag);
  if (material) return material;
  return site.tags[tag] ? { name: site.tags[tag] } : null;
}
