# Launch check

Checked on 30 December 2026 against the practice API in `scripts/`, because the real dashboard could not be reached and no store keys exist yet.
"Practice" means the website did its part correctly, but the real dashboard still has to be tried.

## Test the whole journey (build manual, 5.3)
| Item | Result |
|---|---|
| Home, a collection, search and a product load with images | Pass, practice |
| An old product address answers with a permanent redirect | Pass, practice (Next.js sends 308, the permanent kind, not 301) |
| Add to cart, change quantity, apply a code, see delivery and COD fee | Pass, practice |
| Place a COD order. It shows in the dashboard's Orders | Order placed in practice. Dashboard not checked |
| "Order received" email, and its link opens `/track` | Email not checked. The link's page works in practice |
| Confirm, pack, ship, deliver, and `/track` follows | Pass, practice |
| Out-of-stock item, and a double click on "Place order" makes one order | Pass, practice |
| Accounts: register, sign out, sign in, reset password | Pass, practice. The email itself not checked |
| `sk_` appears nowhere the browser can download | Pass |

## Before launch (integration guide, 11)
| Item | Result |
|---|---|
| Production address registered, development addresses removed | Not done yet. The platform admin does this |
| Secret key is not in any browser bundle | Pass |
| Prices and totals come only from the API | Pass |
| Retrying checkout reuses the same `Idempotency-Key` | Pass |
| Hidden `website` field in the checkout form | Pass |
| `moved` errors redirect permanently | Pass (308, see above) |
| `/reset-password` exists | Pass |
| Customer token in an `httpOnly` cookie | Pass |
| Sign-in route refuses other sites | Pass |
| Server calls send `X-Shopper-IP` | Pass at checkout, which is where it was tested |
| Tracking and reset pages send `Referrer-Policy: no-referrer` | Pass |
| Old Shopify URLs still resolve | Does not apply. There was no Shopify shop |
| Out-of-stock and failed-checkout screens tried | Pass, practice |

Also checked: 18 pages at 375 and 1280 pixels wide have no sideways scrolling and no accessibility errors that the axe tool can find.
Run it again with `tests/journey.py`. The steps are at the top of that file.
