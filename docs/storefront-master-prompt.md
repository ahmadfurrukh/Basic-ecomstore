# Storefront master prompt

A prompt for an AI coding assistant (Claude Code or similar) to build one client's storefront. Fill in every `{{PLACEHOLDER}}`, delete the optional sections you don't need, and paste the whole block into a fresh session opened in the storefront's project.

**Before you use it:**
- The store exists in the dashboard, its address is registered, and you have both store keys (`docs/storefront-build-manual.md`, Part 1).
- The SDK is in the project (Part 2). If the storefront is outside this repository, also copy `docs/storefront-build-manual.md` and `docs/storefront-integration-guide.md` into its `docs/` folder, so the assistant can read them.
- Put the keys in `.env.local` yourself. **Don't paste keys into the prompt.**

---

````markdown
# Build the {{BRAND_NAME}} storefront

You are building the online store for **{{BRAND_NAME}}**, a Pakistani {{BUSINESS_TYPE, e.g. "women's clothing brand"}}.
It's a Next.js (App Router, TypeScript) site that sells through our Commerce API, using `@commerce/sdk`.

Read these first, and follow them exactly:
- `docs/storefront-build-manual.md`: how to set up the SDK, and how every page works.
- `docs/storefront-integration-guide.md`: every API call, the error codes, and the launch checklist.

## Non-negotiable rules
1. **All data comes from the API through `@commerce/sdk`.** No database, no other backend, no hard-coded products or prices.
2. **Never calculate money.** Show prices, discounts, delivery, fees and totals exactly as the API returns them. Amounts are paisa: divide by 100 to display.
3. **Two keys, kept apart.** The secret key (`STORE_SECRET_KEY`) is used only in server code, through `createStorefrontClient` in a file that imports `"server-only"`. Browser code uses the publishable key through `configureStorefront`. Nothing secret goes in a `NEXT_PUBLIC_` variable.
4. **Checkout** sends an `Idempotency-Key` made once per attempt and reused on retry, plus a CSS-hidden `website` bot-trap field.
5. **Fixed paths:** `/track` and `/reset-password` must exist, because the store's emails link to them. Both send `Referrer-Policy: no-referrer`.
6. **Product addresses:** `/products/[slug]` and `/collections/[slug]`. When the API answers `moved`, return a 301 to the new slug with `permanentRedirect`.
7. **Server calls** send the shopper's IP as `X-Shopper-IP`, from the host's trusted `x-forwarded-for`.
8. **Customer tokens** (if accounts are on) live only in an `httpOnly` cookie, through a route handler on this site, like `apps/test-storefront/src/app/api/customer/route.ts`.
9. Never cache cart, checkout, tracking, account pages, or anything about one shopper.
10. Handle every error code listed in the manual's checkout section with a clear message for the shopper. Never show raw JSON.

## Brand and design
- **Feel:** {{DESIGN_STYLE, e.g. "minimal and airy, editorial, lots of white space, large photography"}}
- **Inspiration (for feel only, don't copy):** {{REFERENCE_SITES_OR_NONE}}
- **Colours:** primary {{PRIMARY_HEX}}, accent {{ACCENT_HEX}}, background {{BACKGROUND_HEX}}, text {{TEXT_HEX}}
- **Fonts:** headings {{HEADING_FONT}}, body {{BODY_FONT}} (load through `next/font`)
- **Logo:** {{LOGO_PATH_OR_TEXT, e.g. "public/logo.svg" or "the brand name in the heading font"}}
- **Corners and buttons:** {{e.g. "square corners, solid black buttons with white text"}}
- **Styling:** {{STYLING_APPROACH, e.g. "Tailwind CSS"}}
- **Tone of copy:** {{TONE, e.g. "warm, short sentences"}}. Language: {{LANGUAGE, e.g. "English" or "English with Urdu product names"}}.
- **Mobile first.** Most shoppers are on phones: design for 375px wide, then scale up.
- **Accessible:** real buttons and links, visible focus, labelled form fields, alt text from `alt_text`, good contrast.

## Store details
- **Currency:** PKR, shown as {{PRICE_FORMAT, e.g. "Rs 1,500"}}.
- **Payment methods** come from `getPublicStore().payment_methods`. Labels: COD as "{{COD_LABEL, e.g. Cash on delivery}}", transfer as "{{TRANSFER_LABEL, e.g. Bank or JazzCash/Easypaisa transfer}}".
- **Contact details, address and hours** come from `getPublicStore`. Don't hard-code them.
- **WhatsApp button:** {{YES_OR_NO}}. If yes, link to `https://wa.me/` plus `getPublicStore().whatsapp_number` without the `+`.
- **Tag meanings** (products carry these tags in the dashboard): {{e.g. "`new` = New arrivals, `best-seller` = Best sellers, `featured` = shown on the home page"}}.

## Pages
Build each page below. Content placeholders are fixed text you fill in; everything else comes from the API.

### Header and footer (every page)
- Header: logo, menu of top-level categories from `listPublicCategories` (sub-menus from `parent_id`), search, cart with item count.
- Footer: {{FOOTER_CONTENT, e.g. "contact details, WhatsApp, Instagram {{INSTAGRAM_URL}}, links to Track order, Shipping, Returns"}}.
- Announcement bar: {{ANNOUNCEMENT_TEXT_OR_NONE}}.

### Home `/`
- Hero: {{HERO_DESCRIPTION, e.g. "full-width image public/hero.jpg, heading 'Eid Collection 2026', button to /collections/eid"}}
- Sections, in order: {{HOME_SECTIONS, e.g. "1. New arrivals (tag new, 8 products); 2. Shop by category (top-level categories with images); 3. Best sellers (tag best-seller); 4. Brand story text: {{BRAND_STORY}}"}}

### Collection `/collections/[slug]`
- Title, description and image from the category. SEO from `seo_title` and `seo_description`.
- Product grid: {{GRID_COLUMNS, e.g. "2 columns on mobile, 4 on desktop"}}. Each card: image, name, price, struck-through `compare_at_paisa`, "From" when prices vary, "Sold out" when `available` is false.
- Sort: newest, name, price low to high, price high to low. Paging with `next_cursor`: {{PAGING_STYLE, e.g. "Load more button"}}.

### Search `/search`
- Search box, results from `listPublicProducts({ query: { q } })`, same cards as collections, and a friendly message when nothing matches.

### Product `/products/[slug]`
- Image gallery: {{GALLERY_STYLE, e.g. "swipeable on mobile, thumbnails on desktop"}}. Use `srcSet` from `urls`. Switch to the variant's image when one is chosen.
- Name, price (with sale price), option pickers built from `options` (disable sold-out combinations), stock message ("Only a few left" for `low`), quantity, Add to cart.
- Description rendered as HTML (it's sanitised by the API).
- Extra blocks: {{PRODUCT_EXTRAS, e.g. "Delivery info: {{DELIVERY_TEXT}}; Size guide link: /pages/size-guide"}}.
- Metadata from `seo_title`, `seo_description`, and the first image for Open Graph.

### Cart `/cart`
- Lines with image, options, quantity controls and line total. Warn where `enough_stock` is false.
- Discount code box, with `code_error` shown when it doesn't apply.
- Totals exactly as returned. Button to checkout. Empty-cart state: {{EMPTY_CART_TEXT}}.

### Checkout `/checkout`
- Fields: name, phone, email (optional), address, city, payment method, order note (optional), plus the hidden `website` trap.
- When city, phone or payment method change, call `updateCart` and refresh delivery, COD fee and total.
- Show the bank or wallet transfer instructions before placing a transfer order.
- On success: an order-placed screen with the number, total, transfer instructions if any, and a link to `/track?token=…`. Clear the cart.

### Track `/track`
- Opens from `?token=` (email link), or lets the shopper enter order number and phone.
- Shows status, payment status, courier and tracking number, a timeline from `steps`, and the items.

### Reset password `/reset-password`
- New password (at least 10 characters) and repeat, then `resetCustomerPassword` with the token from the address.

### Account `/account` — {{INCLUDE_ACCOUNTS: YES or NO}}
If yes: sign in, register, forgot password, order history, saved addresses, all through this site's own `/api/customer` route as described in the manual.

### Content pages — {{CONTENT_PAGES, e.g. "About, Shipping, Returns, Contact, Size guide"}}
Static pages in the codebase with this text:
- {{PAGE_NAME}}: {{PAGE_TEXT}}
- {{PAGE_NAME}}: {{PAGE_TEXT}}

### Not found and errors
- A 404 page in the brand's style with a search box and a link home.
- An error page that says something went wrong and offers to try again.

## SEO
- Page titles: {{TITLE_PATTERN, e.g. "Product name | {{BRAND_NAME}}"}}.
- `sitemap.ts` listing the home page, every category and every product (page through `listPublicProducts`).
- `robots.ts` allowing everything except `/cart`, `/checkout`, `/account`, `/track` and `/reset-password`.
- Product JSON-LD (`Product` with `offers` in PKR) on product pages.
- {{SHOPIFY_NOTE, e.g. "This store moved from Shopify: keep /products/<handle> and /collections/<handle> working"}}.

## Settings this site reads
```
NEXT_PUBLIC_API_URL       the Commerce API address
NEXT_PUBLIC_STORE_KEY     the publishable key (pk_)
STORE_SECRET_KEY          the secret key (sk_), server only
```
They're already in `.env.local`. Don't print them, log them or commit them.

## How to work
1. Read the two docs, then show me a short plan: the folder layout, the shared components, and the order you'll build pages in.
2. Build the data layer first (`src/lib/commerce/`), then the layout, then the pages in this order: product, collection, cart, checkout, track, home, the rest.
3. After each page, run the typecheck and lint, and check it in a browser at 375px and 1280px wide.
4. Ask me before adding any library not named here, or any feature not listed here.
5. At the end, go through the "Test the whole journey" list in the manual and the "Before launch" list in the integration guide, and tell me which items pass, which fail, and which you couldn't check.
````

---

## Filling it in: quick reference
| Placeholder | Where it comes from |
|---|---|
| Brand, business type, tone, story | The client |
| Colours, fonts, logo, style | The client's brand guide, or their current site |
| Tag meanings | Whatever tags the store uses on products in the dashboard |
| Payment labels | The store's payment methods under Settings |
| Content page text | The client (shipping, returns and so on) |
| Hero and home sections | The client's current campaign |
| Shopify note | Keep it if the store was imported from Shopify, delete it otherwise |

**Things the prompt must never contain:** store keys, database details, or API addresses other than the one in `.env.local`.
