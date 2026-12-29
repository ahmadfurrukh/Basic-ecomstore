# Storefront integration guide

How to build a client's storefront on this platform. A storefront is a separate site that you design freely. It talks only to the Commerce API. It never touches the database, and it never works out prices or stock itself.

`apps/test-storefront` is a complete, styled storefront that uses everything below (see its README).

## 1. Before you start
In the dashboard's **Platform console**, open the store and:
1. **Register the site's addresses**, for example `https://shop.example.pk` and `http://localhost:3000` for development. Browser calls from anywhere else are refused.
2. **Create two store keys.** Each is shown only once.

| Key | Starts with | Where it lives | Use it for |
|---|---|---|---|
| Publishable | `pk_` | Browser code | Cart, checkout, tracking from the shopper's browser. Only works from a registered address |
| Secret | `sk_` | Server code only | Rendering pages on the server. Also returns exact stock counts |

**Never put a secret key in browser code**, or in an environment variable that reaches the browser (in Next.js, one starting with `NEXT_PUBLIC_`).

```
NEXT_PUBLIC_API_URL=https://api.yourplatform.com
NEXT_PUBLIC_STORE_KEY=pk_...
STORE_SECRET_KEY=sk_...
```

## 2. Set up the SDK
`@commerce/sdk` is a typed client generated from the API, so your editor knows every field.

```ts
import { configureStorefront, listPublicProducts } from "@commerce/sdk";

configureStorefront({ baseUrl: process.env.NEXT_PUBLIC_API_URL!, storeKey: process.env.NEXT_PUBLIC_STORE_KEY! });

const { data, error } = await listPublicProducts({ query: { category: "kurtas", sort: "newest" } });
```

That shared setup is for browser code. **On your server, use a separate client** with the secret key, and pass it to each call. During server rendering, browser modules run in the same process, so sharing one client could mix the two keys:

```ts
import { createStorefrontClient, listPublicProducts } from "@commerce/sdk";

const serverApi = createStorefrontClient({ baseUrl: process.env.NEXT_PUBLIC_API_URL!, storeKey: process.env.STORE_SECRET_KEY! });
const { data } = await listPublicProducts({ client: serverApi, headers: { "X-Shopper-IP": shopperIp } });
```

A step-by-step build, with every page: `docs/storefront-build-manual.md`.

Every call returns `{ data, error }`. Errors always look like this, and you branch on `code`, which never changes:

```json
{ "error": { "code": "out_of_stock", "message": "Some items don't have enough stock.", "fields": { "<variant id>": "Only 2 left." } } }
```

## 3. Money
All amounts are whole **paisa** in fields ending `_paisa`. Rs 1,500 is `150000`. Divide by 100 to display. **Always show the totals the API gives you. Never add anything up yourself**, because sales, codes and delivery rules all live on the server.

## 4. Catalog
| Call | Gives you |
|---|---|
| `getPublicStore` | Name, contact details, payment methods, transfer instructions |
| `listPublicCategories` | Visible categories, collections and sale groups, in order. `parent_id` builds the tree |
| `listPublicProducts` | Live products. Filter by `q`, `category` (slug) or `tag`; sort by `newest`, `name`, `price_asc`, `price_desc` |
| `getPublicProduct` | One product by slug, with options, variants and images |

- **Paging:** pass `next_cursor` back as `cursor`. It's null on the last page.
- **Prices** already include any running sale. Show `compare_at_paisa` struck through when it's present.
- **Stock:** each variant has `availability`: `in_stock`, `low` or `out`. Exact counts only come to secret keys.
- **Tags** mean whatever you decide, such as `new` or `best-seller`.
- **Images:** `urls` maps widths to addresses, for example `{ "600": "...", "1200": "..." }`. Use them for `srcset`. Not every width exists on every image.
- **Descriptions** are HTML that the API has already sanitised, so they're safe to render.

### Changed addresses
When a product's handle changes, the old one returns a 404 with code `moved` and the new slug in `fields.slug`. **Answer with a 301 to the new address**, so old links and search rankings keep working. Slugs imported from Shopify stay the same, so `/products/<handle>` and `/collections/<handle>` can match the old site.

### Caching
Render catalog pages on the server with the secret key and revalidate on a timer (for example every 60 seconds). Don't cache carts, checkout, tracking or anything about a signed-in shopper.

## 5. Cart
1. `createCart` returns a **token**, shown only once. Store it (for example in `localStorage`) and send it as the `X-Cart-Token` header.
2. `setCartItem` sets a line to a quantity. Zero removes it.
3. `updateCart` applies a `code`, or gives the `city`, `phone` and `payment_method`. Delivery and fees depend on these, so call it when they change.
4. `getCart` returns current lines and totals.

Check `code_error` to tell the shopper why a code didn't apply, and `enough_stock` on each line. Items taken off sale simply drop out of the cart.

## 6. Checkout
```ts
const { data, error } = await checkout({
  headers: { "X-Cart-Token": token, "Idempotency-Key": attemptId },
  body: { name, phone, email, address, city, payment_method: "cod" },
});
```

- **`Idempotency-Key` is required.** Make one when the shopper starts checking out (`crypto.randomUUID()`) and **reuse it if you retry**. That way a double click or a dropped connection can't place two orders.
- **Phone is required, email is optional.** Pakistani numbers in the usual forms are fine.
- **Limits:** a shopper can order up to the store's per-item limit (20 unless the store changes it), and a phone can have 5 unconfirmed orders at once. These stop one person holding a store's stock for free.
- **Bot trap:** keep a `website` field in your form, hidden from people with CSS, and send what's in it. Bots fill it in, and those orders are refused.
- **The response** has the order `number`, `tracking_token`, and `manual_transfer_instructions` to show for a bank or wallet transfer.

Common errors: `out_of_stock` (`fields` says which items), `code_refused`, `invalid_phone`, `cart_changed`, `payment_method_unavailable`, `quantity_limit`, `too_many_open_orders`, `rate_limited`.

## 7. Order tracking
`trackOrder` finds an order by `token`, or by `number` and `phone` together. Build your tracking link from the token. Treat it as private, because anyone with it can see that order. It shows status changes only; staff notes stay private.

Number-and-phone lookups are limited to 10 an hour per order, so offer the emailed link first. Set `Referrer-Policy: no-referrer` on your tracking and reset-password pages, so their tokens don't leak to other sites through the `Referer` header.

## 8. Customer accounts (optional)
Guest checkout is the default. Accounts add order history and saved addresses. An account belongs to one store.

**Keep the customer token on your server.** Your server signs the shopper in and holds the token in an `httpOnly` cookie on your own domain. Never put it in `localStorage`, where any script could read it. `apps/test-storefront/src/app/api/customer/route.ts` is a complete example.

| Call | Notes |
|---|---|
| `registerCustomer` | A new email signs in straight away. A known email returns `needs_email_confirmation: true` with no token, and the owner gets a link. See **What an account can see** below |
| `loginCustomer` | Send `X-Cart-Token` too, and the guest cart joins the account |
| `forgotCustomerPassword` / `resetCustomerPassword` | The email links to **your** site at `/reset-password?token=...`, so build that page |
| `getCustomerProfile`, `updateCustomerProfile` | Send `Authorization: Bearer <token>` and the store key. Only the name can be changed: a phone number can't be proved, so it can't be claimed |
| `listCustomerAddresses`, `addCustomerAddress`, `updateCustomerAddress`, `deleteCustomerAddress` | Saved addresses |
| `listCustomerOrders`, `getCustomerOrder` | Order history |
| `logoutCustomer` | Ends this device's session |

Migrated Shopify customers have no password here. They use forgot-password, or register, to get an email link.

**What an account can see.** Anyone can sign up with an email they don't own, so:
- A new account sees only the orders it placed while signed in.
- Using an emailed link (forgot-password, or the link sent on registering a known email) proves the address. The account then also sees orders placed with that email, and any older sessions on it end.
- A guest's checkout never changes an existing customer's email or phone, and never adds to the address book of a customer with an account.

## 9. Limits
Calls are rate-limited per shopper. A `429` with code `rate_limited` means wait and try again. Don't retry in a tight loop.

**If you call the API from your server** with the secret key, send the shopper's IP address in `X-Shopper-IP`. Otherwise all your shoppers share one limit, and one of them can lock out the rest. Take it from your own hosting's trusted header, not from anything the browser can set. The header is ignored on publishable keys.

## 10. Versioning
The API is at `/v1`. Inside a version, changes only add things, so ignore fields you don't recognise. A breaking change means `/v2`, with at least 6 months' notice in the SDK changelog. Pin your SDK version.

## 11. Before launch
- [ ] The production address is registered, and development addresses are removed if they're no longer needed.
- [ ] The secret key isn't in any browser bundle. Search your build output for `sk_`.
- [ ] Prices and totals are displayed only from API responses.
- [ ] Retrying checkout reuses the same `Idempotency-Key`.
- [ ] The hidden `website` field is in the checkout form.
- [ ] `moved` errors answer with a 301.
- [ ] `/reset-password` exists, if you offer accounts.
- [ ] The customer token is in an `httpOnly` cookie, if you offer accounts.
- [ ] Your sign-in route refuses other sites' Origins, if you offer accounts.
- [ ] Server calls send `X-Shopper-IP`.
- [ ] Tracking and reset-password pages send `Referrer-Policy: no-referrer`.
- [ ] Old Shopify URLs still resolve. Test a sample from the live site.
- [ ] Out-of-stock and failed-checkout screens have been tried.
