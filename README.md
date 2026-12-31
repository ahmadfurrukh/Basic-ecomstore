# Chulha Corner

Your online shop: home, categories, search, product pages, cart, checkout, order tracking, customer accounts and policy pages.
Products, prices, stock and orders live in your dashboard. This folder is the website.

## See it on your computer (no keys needed)
Needs Node.js 20.12 or newer from https://nodejs.org

1. Open a terminal in this folder and run `npm install`
2. Run `npm run demo`
3. Open http://localhost:3201

This is practice mode. You can place orders and make an account, but they are pretend and disappear when you stop it.
The discount code PRACTICE10 works here only.

## Go live
**1. Get these from the platform admin**
- An invitation to your store in the dashboard, as its owner. Ask for the name Chulha Corner and the order prefix CHULHA.
- Your two store keys, `pk_...` and `sk_...`. Never share the `sk_` one, not even in a chat.

**2. Check your details.** Open `store-setup/store.json`. Fill in `whatsapp_number`, `address` and `hours` if you want them shown.
Check the delivery fee and the free delivery amount. The loader copies them into the dashboard, and checkout uses them from there.
Measure your products with `SIZES-TO-CHECK.md`. Sizes are not in the shop until you confirm them.

**3. Connect.** Copy `.env.example` to a new file called `.env.local` and put in your two keys.

**4. Load the products.** Run `npm run load-store`. It asks for your dashboard sign-in, shows what it will do, and waits for your yes.
It adds the contact details, delivery charges, 9 categories, photos and 31 products. It is safe to run again: it skips what is
already there. If you do not enter stock, products show as sold out until you add it in the dashboard.

**5. Put it online with Vercel**
- Put this folder in a private GitHub repository and import it at https://vercel.com. `.env.local` is left out on purpose.
- In the project's settings add `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STORE_KEY` and `STORE_SECRET_KEY`, then deploy.
- Vercel's free plan is for personal, non-commercial use. Check its terms before you sell from it.

**6. Connect your domain.** Add chulhacorner.com in Vercel and copy the DNS records it shows to wherever you bought the domain.
Set `NEXT_PUBLIC_SITE_URL=https://chulhacorner.com` and deploy again.

**7. Register the address.** Send https://chulhacorner.com to the platform admin to register as the production address.
The cart does not work until this is done.

**8. Turn on order emails** in the dashboard under Settings, Store email, then press Send test.

**9. Place one real test order**, check it in the dashboard, then cancel it.

## Change things later
| To change | Go to |
|---|---|
| Products, photos, prices, stock, orders, delivery fee | The dashboard |
| Headline, home page wording and pictures, material names, exchange days | `src/site.config.ts` |
| Which products show under Trending now, Ready for Ramadan, Ready for Ramadan, Iron, Clay and so on | Tags on the product in the dashboard: `iron`, `clay`, `wood`, `glass`, `steel`, `silicone`, `plastic`, `featured`, `trending`, `ramadan`, `new`, `best-seller` |
| Colours and fonts | top of `src/app/globals.css` |
| Policy pages | `src/app/delivery`, `exchanges`, `privacy`, `terms`, `about` |

Prices, delivery charges, phone, email, address and hours are never written in the website's code. Change them in the dashboard and the site follows.

The product photos are stand-ins for the same kind of item. Replace them in the dashboard with photos of your own stock before you sell.

## If something is wrong
- **"We're opening the shop"** stays for more than a minute: the API address or `sk_` key is wrong, or the API is down.
- **The shop loads but nothing goes in the cart:** the website address is not registered for your store.
- **Products show as sold out:** add stock in the dashboard.

Keep `/track` and `/reset-password` at those addresses, because store emails link to them. Do not edit `src/vendor/commerce-sdk`.

## Design

Red, black and sage, with Urdu names. Banners, sets, the first eight products and Urdu names are in `src/site.config.ts`. Prices, stock and descriptions come from the dashboard. If a product has no photo in the dashboard, the copy in `public/img/p` is used.
