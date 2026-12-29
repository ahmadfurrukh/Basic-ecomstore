# Building a Next.js storefront: step by step

How to build one client's storefront as a separate Next.js site, connect it to their store in the dashboard, and put it live. For the rules behind each step, and every call in detail, see `docs/storefront-integration-guide.md`. `apps/test-storefront` is a complete, styled storefront that does all of it, and the best starting point for a new one.

A storefront only ever talks to the Commerce API, through `@commerce/sdk`. It never reads the database, and never works out a price, total or stock level itself.

## What you'll end up with
```
Shopper's browser ──► the storefront (Next.js, your design, on Vercel or anywhere)
                          │  publishable key (pk_) in the browser: cart, checkout, tracking
                          │  secret key (sk_) on its server: catalog pages
                          ▼
                     Commerce API ──► the store's data
                          ▲
Store staff ─────────► Dashboard (products, orders, settings)
```
The dashboard and the storefront never talk to each other. Both talk to the API, and the store key is what ties the storefront to one store.

---

## Part 1: Connect the store in the dashboard

You need a platform admin account with two-step sign-in turned on.

### 1.1 Create the store
Platform console → **Add a store**. Give it a name, a handle, and an order prefix (`HAYA` gives order numbers like `HAYA-1001`).

### 1.2 Register the storefront's addresses
On the store's page, add every address the storefront will run on. Browser calls from any other address are refused.

| Kind | Example | When |
|---|---|---|
| `production` | `https://shop.example.pk` | The live site. **Emails link here** |
| `staging` | `https://staging.shop.example.pk` | A test copy |
| `preview` | `https://my-store.vercel.app` | Vercel's address, before the domain is ready |
| `development` | `http://localhost:3000` | Your computer |

Enter the address exactly as the browser shows it: `https://`, no path, and no `/` at the end.

**Emails use the `production` address** (or the first one, if there's no production address yet). Order emails link to `<address>/track?token=…`, and password emails link to `<address>/reset-password?token=…`. **Your storefront must have pages at exactly `/track` and `/reset-password`.**

### 1.3 Create the two store keys
On the same page, create a **publishable** key and a **secret** key. Each is shown once, so copy it straight into the storefront's settings.

| Key | Starts with | Goes in | Never |
|---|---|---|---|
| Publishable | `pk_` | `NEXT_PUBLIC_STORE_KEY` | — |
| Secret | `sk_` | `STORE_SECRET_KEY` | In browser code, or any variable starting `NEXT_PUBLIC_` |

If a key leaks, create a new one, switch the storefront to it, then revoke the old one.

### 1.4 Invite the owner and set up the store
**Invite the store owner** from the store's page. The owner then sets up, under **Settings**:
- Contact details, address and hours (shown by your storefront).
- Delivery fee, city rates, free-delivery threshold and COD fee.
- Payment methods, and transfer instructions if bank or wallet transfer is on.
- **Store email** (owners only), then **Send test**. Without it, shoppers get no order emails or password links.

### 1.5 Add products
Add products, images and categories in the dashboard, or import them from Shopify (`docs/shopify-migration.md`). Only products set to **live** appear on the storefront.

---

## Part 2: Create the storefront project

### 2.1 Choose where it lives
| | In this repository | In its own repository |
|---|---|---|
| Folder | `apps/<client>-storefront` | Anywhere |
| SDK | Linked as `@commerce/sdk`, always up to date | A copied folder you refresh when the API changes |
| Best for | Storefronts you maintain yourself | Handing the site to another developer or agency |

**In this repository:**
1. Copy `apps/test-storefront` to `apps/<client>-storefront`, and change `"name"` in its `package.json`.
2. Add `"apps/<client>-storefront"` to `pnpm-workspace.yaml`.
3. Run `pnpm install`.

Its `next.config.ts` already has `transpilePackages: ["@commerce/sdk"]`, which it needs.

**In its own repository:**
1. Create the project:
   ```bash
   npx create-next-app@latest my-storefront --typescript --app --src-dir --eslint
   ```
2. Copy this repository's `packages/sdk/src` folder into the new project as `src/vendor/commerce-sdk`. It has no dependencies of its own.
3. In the new project's `tsconfig.json`, under `compilerOptions.paths`, add:
   ```json
   "@commerce/sdk": ["./src/vendor/commerce-sdk/index.ts"]
   ```
   Now `import … from "@commerce/sdk"` works exactly as in the examples below.
4. When the API changes, copy the folder again. Never edit it by hand.

### 2.2 Settings
Create `.env.local` (Next.js keeps it out of git by default), and set the same values in your host's settings:
```
NEXT_PUBLIC_API_URL=https://ecommerce-dashboard-5p18.onrender.com
NEXT_PUBLIC_STORE_KEY=pk_...
STORE_SECRET_KEY=sk_...
```
`NEXT_PUBLIC_API_URL` is the API's address: the Render address above for the free demo, or `https://api.yourplatform.com` once there's a domain. Next.js builds `NEXT_PUBLIC_` values into the code, so redeploy after changing them.

---

## Part 3: Connect the SDK

Make two files: one for the server, one for the browser. Keep them apart, so the secret key can never end up in the browser.

### 3.1 Server: `src/lib/commerce/server.ts`
```ts
import "server-only"; // the build fails if browser code imports this file

import { createStorefrontClient } from "@commerce/sdk";
import { headers } from "next/headers";

/** Catalog calls from the server, with the secret key. Pass it to every server call: { client: serverApi }. */
export const serverApi = createStorefrontClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL!,
  storeKey: process.env.STORE_SECRET_KEY!,
});

/** Send with server calls, so rate limits apply per shopper and not to your whole server. */
export async function shopperHeaders(): Promise<Record<string, string>> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
  return ip ? { "X-Shopper-IP": ip } : {};
}
```
Use `createStorefrontClient` on the server, not `configureStorefront`. `configureStorefront` changes one shared client, and during server rendering the browser setup below runs in the same process. With a separate server client, the two keys can't mix.

On Vercel, `x-forwarded-for` is set by Vercel itself. On another host, read the client IP from whatever header that host guarantees, never one the browser can set.

### 3.2 Browser: `src/lib/commerce/browser.ts`
```ts
"use client";

import { configureStorefront, createCart } from "@commerce/sdk";

configureStorefront({
  baseUrl: process.env.NEXT_PUBLIC_API_URL!,
  storeKey: process.env.NEXT_PUBLIC_STORE_KEY!, // publishable: only works from a registered address
});

const CART_KEY = "cart-token";

export function cartToken(): string | null {
  return window.localStorage.getItem(CART_KEY);
}

export function forgetCart(): void {
  window.localStorage.removeItem(CART_KEY);
}

/** The shopper's cart token, making a cart the first time. */
export async function ensureCart(): Promise<string> {
  const existing = cartToken();
  if (existing) return existing;
  const { data, error } = await createCart();
  if (!data) throw new Error(errorCode(error));
  window.localStorage.setItem(CART_KEY, data.token);
  return data.token;
}

/** The stable error code from any SDK error, such as "out_of_stock". */
export function errorCode(error: unknown): string {
  return (error as { error?: { code?: string } })?.error?.code ?? "unknown_error";
}
```
Import this file from every client component that calls the SDK, even if you only need the setup: `import "@/lib/commerce/browser";`.

### 3.3 Shared helpers: `src/lib/commerce/format.ts`
```ts
import type { PublicImage } from "@commerce/sdk";

/** Amounts arrive as whole paisa: 150000 is Rs 1,500. Only ever display what the API sent. */
export function rupees(paisa: number): string {
  return `Rs ${(paisa / 100).toLocaleString("en-PK")}`;
}

/** Every processed width of an image, for <img srcSet>. Not every width exists on every image. */
export function srcSet(image: PublicImage): string {
  return Object.entries(image.urls)
    .map(([width, url]) => `${url} ${width}w`)
    .join(", ");
}

/** The smallest version at least `min` pixels wide, for a plain src. */
export function imageUrl(image: PublicImage, min = 600): string {
  const widths = Object.keys(image.urls).map(Number).sort((a, b) => a - b);
  const width = widths.find((w) => w >= min) ?? widths[widths.length - 1];
  return image.urls[String(width)];
}
```

### 3.4 How every call works
```ts
const { data, error } = await getPublicProduct({ client: serverApi, path: { slug } });
if (error) {
  // error.error.code never changes: branch on it. error.error.message is safe to show.
}
```
Every call returns `{ data, error }`. It doesn't throw on an API error.

---

## Part 4: Build the pages

These are the pages a storefront needs. The design is yours: only the data and the rules are fixed.

| Page | Path | Renders on | Key | Calls |
|---|---|---|---|---|
| Layout (header, footer) | all | Server | Secret | `getPublicStore`, `listPublicCategories` |
| Home | `/` | Server | Secret | `listPublicProducts` (by tag, such as `featured`) |
| Collection | `/collections/[slug]` | Server | Secret | `listPublicCategories`, `listPublicProducts({ query: { category } })` |
| Search | `/search?q=` | Server | Secret | `listPublicProducts({ query: { q } })` |
| Product | `/products/[slug]` | Server, plus a client "Add to cart" | Both | `getPublicProduct`, then `setCartItem` |
| Cart | `/cart` | Client | Publishable | `getCart`, `setCartItem`, `updateCart` |
| Checkout | `/checkout` | Client | Publishable | `updateCart`, `checkout` |
| Order placed | `/order/[number]` or on the checkout page | Client | Publishable | Shows `checkout`'s response |
| Tracking | `/track` **(fixed path)** | Client | Publishable | `trackOrder` |
| Reset password | `/reset-password` **(fixed path)** | Client | Publishable | `resetCustomerPassword` |
| Account (optional) | `/account` | Client, through your own route | Secret, on your server | See 4.8 |

Keep `/products/<handle>` and `/collections/<handle>` if the store came from Shopify: imported slugs keep their Shopify handles, so old links and search rankings carry over.

### 4.1 Layout
```tsx
// src/app/layout.tsx
import { getPublicStore, listPublicCategories } from "@commerce/sdk";
import Link from "next/link";

import { serverApi } from "@/lib/commerce/server";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ data: store }, { data: categories }] = await Promise.all([
    getPublicStore({ client: serverApi }),
    listPublicCategories({ client: serverApi }),
  ]);
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">{store?.name}</Link>
          <nav>
            {categories
              ?.filter((c) => c.parent_id === null)
              .map((c) => (
                <Link key={c.id} href={`/collections/${c.slug}`}>{c.name}</Link>
              ))}
          </nav>
          <Link href="/cart">Cart</Link>
        </header>
        {children}
        <footer>
          {store?.contact_phone} · {store?.contact_email} · {store?.address}
        </footer>
      </body>
    </html>
  );
}
```
Categories come in display order. `parent_id` builds menus with sub-menus.

### 4.2 Collection
```tsx
// src/app/collections/[slug]/page.tsx
import { listPublicCategories, listPublicProducts } from "@commerce/sdk";
import Link from "next/link";
import { notFound } from "next/navigation";

import { rupees } from "@/lib/commerce/format";
import { serverApi, shopperHeaders } from "@/lib/commerce/server";

export default async function Collection({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cursor?: string; sort?: "newest" | "name" | "price_asc" | "price_desc" }>;
}) {
  const { slug } = await params;
  const { cursor, sort } = await searchParams;
  const headers = await shopperHeaders();
  const [{ data: categories }, { data: page }] = await Promise.all([
    listPublicCategories({ client: serverApi, headers }),
    listPublicProducts({ client: serverApi, headers, query: { category: slug, cursor, sort, limit: 24 } }),
  ]);
  const category = categories?.find((c) => c.slug === slug);
  if (!category || !page) notFound();
  return (
    <main>
      <h1>{category.name}</h1>
      <ul>
        {page.items.map((p) => (
          <li key={p.id}>
            <Link href={`/products/${p.slug}`}>{p.name}</Link>
            {p.compare_at_paisa && <s>{rupees(p.compare_at_paisa)}</s>} {rupees(p.min_price_paisa)}
            {!p.available && " · Sold out"}
          </li>
        ))}
      </ul>
      {page.next_cursor && <Link href={`?cursor=${page.next_cursor}`}>More</Link>}
    </main>
  );
}
```
- **Paging:** pass `next_cursor` back as `cursor`. It's `null` on the last page. `limit` is 1 to 100.
- **Prices** already include any running sale. Show `compare_at_paisa` struck through when present. If `min_price_paisa` and `max_price_paisa` differ, show "From …".
- **Images:** each summary has one `image`, or `null`.

### 4.3 Product
```tsx
// src/app/products/[slug]/page.tsx
import { getPublicProduct } from "@commerce/sdk";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { serverApi, shopperHeaders } from "@/lib/commerce/server";
import { AddToCart } from "./add-to-cart";

async function load(slug: string) {
  const { data, error } = await getPublicProduct({ client: serverApi, headers: await shopperHeaders(), path: { slug } });
  const moved = (error as { error?: { code?: string; fields?: { slug?: string } } })?.error;
  if (moved?.code === "moved" && moved.fields?.slug) permanentRedirect(`/products/${moved.fields.slug}`); // a 301
  if (!data) notFound();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await load((await params).slug);
  return { title: product.seo_title || product.name, description: product.seo_description || product.short_description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = await load((await params).slug);
  return (
    <main>
      <h1>{product.name}</h1>
      {/* Sanitised by the API, so safe to render as HTML. */}
      <div dangerouslySetInnerHTML={{ __html: product.description }} />
      <AddToCart product={product} />
    </main>
  );
}
```
```tsx
// src/app/products/[slug]/add-to-cart.tsx
"use client";

import { setCartItem, type PublicProduct } from "@commerce/sdk";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ensureCart, errorCode } from "@/lib/commerce/browser";
import { rupees } from "@/lib/commerce/format";

export function AddToCart({ product }: { product: PublicProduct }) {
  const router = useRouter();
  const [variantId, setVariantId] = useState(product.variants.find((v) => v.availability !== "out")?.id ?? "");
  const [problem, setProblem] = useState("");
  const variant = product.variants.find((v) => v.id === variantId);

  async function add() {
    const token = await ensureCart();
    const { error } = await setCartItem({ headers: { "X-Cart-Token": token }, body: { variant_id: variantId, quantity: 1 } });
    if (error) setProblem(errorCode(error) === "out_of_stock" ? "Sorry, that just sold out." : "Couldn't add that. Try again.");
    else router.push("/cart");
  }

  return (
    <div>
      {product.variants.length > 1 && (
        <select value={variantId} onChange={(e) => setVariantId(e.target.value)}>
          {product.variants.map((v) => (
            <option key={v.id} value={v.id} disabled={v.availability === "out"}>
              {v.option_values.join(" / ")}
            </option>
          ))}
        </select>
      )}
      {variant && (
        <p>
          {variant.compare_at_paisa && <s>{rupees(variant.compare_at_paisa)}</s>} {rupees(variant.price_paisa)}
          {variant.availability === "low" && " · Only a few left"}
        </p>
      )}
      <button disabled={!variant || variant.availability === "out"} onClick={add}>Add to cart</button>
      {problem && <p role="alert">{problem}</p>}
    </div>
  );
}
```
- **Options:** `product.options` lists each option and its values, for example Size: S, M, L. Each variant's `option_values` follows the same order.
- **Stock:** each variant's `availability` is `in_stock`, `low` or `out`. Exact counts (`available_quantity`) only come with the secret key: don't pass them to the browser if the store doesn't want them shown.
- **Variant images:** `image_media_id` matches an image's `id` in `product.images`. Switch the main image when the shopper picks that variant.
- **Images:** `<img src={imageUrl(image)} srcSet={srcSet(image)} sizes="(min-width: 768px) 50vw, 100vw" alt={image.alt_text} />`.

### 4.4 Cart
A client page. Load with `getCart({ headers: { "X-Cart-Token": token } })`.

| You want to | Call |
|---|---|
| Change a quantity | `setCartItem({ headers, body: { variant_id, quantity } })`. Zero removes the line |
| Apply a discount code | `updateCart({ headers, body: { code } })`. If it doesn't apply, `code_error` says why |
| Show delivery and COD fee | `updateCart` with `city`, `phone` and `payment_method` as the shopper fills them in |

Show `subtotal_paisa`, `sale_discount_paisa`, `code_discount_paisa`, `shipping_paisa`, `cod_fee_paisa` and `total_paisa` exactly as returned. Warn on any line where `enough_stock` is false. Items taken off sale simply drop out of the cart.

### 4.5 Checkout
```tsx
// in a "use client" checkout page
import { checkout } from "@commerce/sdk";

// One key per attempt to buy, made once, and reused on every retry, so a double click can't order twice.
const [attempt] = useState(() => crypto.randomUUID());

async function placeOrder() {
  const { data, error } = await checkout({
    headers: { "X-Cart-Token": cartToken()!, "Idempotency-Key": attempt },
    body: { name, phone, email: email || null, address, city, payment_method: method, website: honeypot },
  });
  if (data) {
    forgetCart();
    // Show data.number and rupees(data.total_paisa). For a transfer, show data.manual_transfer_instructions.
    // Link to `/track?token=${data.tracking_token}`.
  } else {
    // Branch on errorCode(error).
  }
}
```
- **Payment methods:** offer only those in `getPublicStore().payment_methods`: `cod` and/or `manual_transfer`.
- **Phone is required, email optional.** Normal Pakistani formats are fine.
- **The `website` field** is a bot trap. Put an input in the form, hide it from people with CSS (not `type="hidden"`), and send whatever's in it. Bots fill it in, and those orders are refused.
- **Errors to handle:**

| Code | Tell the shopper |
|---|---|
| `out_of_stock` | Which items, from `fields`, and send them back to the cart |
| `cart_changed` | Prices or items changed: show the cart again |
| `code_refused` | The discount code no longer applies |
| `invalid_phone` | Check the phone number |
| `payment_method_unavailable` | Pick another payment method |
| `quantity_limit` | Too many of one item (the store's limit, 20 unless changed) |
| `too_many_open_orders` | This phone already has 5 unconfirmed orders |
| `rate_limited` | Wait a moment and try again |

### 4.6 Tracking: `/track`
```tsx
"use client";
import { trackOrder } from "@commerce/sdk";
import "@/lib/commerce/browser";

// From an email link:
await trackOrder({ query: { token } });
// Or typed in by the shopper:
await trackOrder({ query: { number, phone } });
```
Show `fulfillment_status`, `payment_status`, `courier`, `tracking_number`, `tracking_url` if set, the `steps` timeline and the `items`. Offer the emailed link first: number-and-phone lookups are limited to 10 an hour per order.

### 4.7 Reset password: `/reset-password`
Read `token` from the address, ask for a new password (at least 10 characters), and call `resetCustomerPassword`. The email that links here comes from the API, using the store's production address.

### 4.8 Customer accounts (optional)
Guest checkout is the default. If the store wants accounts, **keep the customer token on your server**, in an `httpOnly` cookie on your own domain. Never put it in `localStorage`.

Copy `apps/test-storefront/src/lib/customer-session.ts` and the routes under `apps/test-storefront/src/app/api/customer/`. Together they are a complete sign-in, register, sign-out, profile, addresses and "my orders" setup that:
- calls the API with the secret key and sends `X-Shopper-IP`;
- keeps the token in an `httpOnly` cookie;
- refuses calls from other sites' Origins;
- passes the guest's cart token at sign-in, so their cart joins the account.

Your account pages then call your own `/api/customer` routes, never the API directly.

**Signed-in checkout.** For an order to be saved to the shopper's account, checkout has to send their token, which only your server has. The test storefront therefore places every order through its own `src/app/api/checkout/route.ts`, which forwards the cart token, the `Idempotency-Key` and the order with the secret key, and adds the token when there is one. Guests go the same way. The full list of account calls is in the integration guide, section 8.

### 4.9 Required headers
In `next.config.ts`, stop tracking and reset tokens leaking through the `Referer` header:
```ts
async headers() {
  return [
    { source: "/track", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    { source: "/reset-password", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
  ];
},
```
(Inside this repository, keep `transpilePackages: ["@commerce/sdk"]` too.)

### 4.10 Caching
Catalog pages can be cached on the server and refreshed on a timer, for example every 60 seconds. Never cache the cart, checkout, tracking, account pages, or anything about one shopper. If prices or stock look out of date after a change in the dashboard, caching is the first thing to check.

---

## Part 5: Deploy and go live

### 5.1 Deploy on Vercel
1. Push the storefront to GitHub, and import it in Vercel. In this repository, set Root Directory to `apps/<client>-storefront`.
2. Add `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STORE_KEY` and `STORE_SECRET_KEY`.
3. Deploy, and note the address.

A business storefront needs Vercel Pro, not Hobby (Hobby is for non-commercial use only). Any host that runs Next.js works.

### 5.2 Register the address
Back in the dashboard, add the deployed address to the store's addresses (Part 1.2): `preview` for a `vercel.app` address, `production` for the real domain. Until it's registered, cart and checkout calls from the browser are refused.

### 5.3 Test the whole journey
- [ ] Home, a collection, search and a product all load, with images.
- [ ] An old Shopify product address answers with a 301 to the right page.
- [ ] Add to cart, change a quantity, apply a code, and see delivery and the COD fee appear.
- [ ] Place a COD order. It shows in the dashboard's Orders.
- [ ] The shopper gets the "order received" email, and its tracking link opens your `/track`.
- [ ] Take the order through confirm, pack, ship and deliver in the dashboard. `/track` follows along.
- [ ] Try an out-of-stock item, and a double click on "Place order". Only one order appears.
- [ ] If there are accounts: register, sign out, sign in, reset password from the emailed link.
- [ ] Search the built site for `sk_`. It must not appear anywhere the browser can download.

Then go through the **Before launch** list in `docs/storefront-integration-guide.md`.

### 5.4 Point the domain
Add the store's domain in Vercel, update DNS, then in the dashboard add the domain as `production`. Remove `development` and `preview` addresses that are no longer needed.

---

## When something goes wrong
| You see | Likely cause |
|---|---|
| Browser calls fail with a CORS error, or `403 origin_not_allowed` | The page's address isn't registered for this store, or doesn't match exactly (`https`, `www`, trailing `/`) |
| `401 invalid_store_key` on every call | A missing, mistyped or revoked key |
| Server pages fail, browser works | `STORE_SECRET_KEY` isn't set on the host |
| A product is missing | It isn't set to live, or it isn't in that category |
| The first page load takes up to a minute | The free demo API is waking up. Paid hosting doesn't sleep |
| Prices or stock look stale | Server caching: shorten or turn off the cache for that page |
| No order emails | The store's email isn't set up: Settings → Store email → Send test |
| Email links go to the wrong site | The store's `production` address is wrong or missing |
| `429 rate_limited` on server pages under load | Server calls aren't sending `X-Shopper-IP`, so all shoppers share one limit |

## Keeping the SDK up to date
The API only adds within `/v1`, so an old SDK keeps working. To use new fields:
- **In this repository:** nothing to do. `pnpm sdk:generate` updates it for everyone.
- **In its own repository:** copy `packages/sdk/src` over `src/vendor/commerce-sdk` again, then run the storefront's typecheck.
