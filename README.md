# Storefront starter

A complete online store (catalog, cart, checkout, order tracking, customer accounts) that gets its products, prices and
orders from a store in the commerce dashboard. Redesign it as you like.

## You need from the platform admin
1. Your own store in the dashboard, and an invitation to sign in to it as its owner.
2. Your store's two keys: `pk_...` and `sk_...`.
3. These addresses registered for your store: `http://localhost:3201` (development), and later your live address.

Keep the `sk_` key private: only in `.env.local` and your host's settings, never in git, chat or a screenshot.

## Run it
Needs Node.js 20.9 or newer.
1. `npm install`
2. Copy `.env.example` to `.env.local` and put in your two keys.
3. `npm run dev`, then open http://localhost:3201

"This store isn't connected yet" means the API address or `sk_` key is wrong, or the API is waking up: wait 30 seconds
and refresh. If the shop loads but the cart fails, your address isn't registered for your store.

## Make it yours
- `src/site.config.ts`: tagline, hero, announcement bar and home page sections.
- `src/app/globals.css`: colours, fonts and shapes, at the top.
- `docs/storefront-master-prompt.md`: a prompt to redesign it with an AI assistant.
- Products, categories, prices, delivery charges and contact details are set in the dashboard, not here.

Keep `/track` and `/reset-password` at those addresses: store emails link to them. Don't edit `src/vendor/commerce-sdk`:
it's the SDK, and gets replaced when the API changes.

## Put it live
1. Push this folder to your own repository and import it in Vercel.
2. Add the three settings from `.env.example`, with your real keys, and deploy.
3. Send the live address to the platform admin to register. The cart works once that's done.

## The docs
`docs/` was written inside the platform's repository. Where it says `apps/test-storefront`, that's this project, and
where it says `packages/sdk`, that's `src/vendor/commerce-sdk`, which is already connected.
