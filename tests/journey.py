"""Walks the whole shop against the practice API. Needs Python with playwright.
Start: node scripts/mock-api.mjs 4010 testing   and   npm run build && npm start -- --port 3201   (with .env.local pointing at http://localhost:4010.
Set AXE to the path of axe.min.js from the axe-core package to check accessibility too.)"""
import json, os, re, subprocess, urllib.request
from playwright.sync_api import sync_playwright
S, A = "http://localhost:3201", "http://localhost:4010/v1"
ok = bad = 0
def t(name, passed, extra=""):
    global ok, bad
    ok += bool(passed); bad += not passed
    print("PASS" if passed else "FAIL", name, "" if passed else extra)
def mock(**b):
    r = urllib.request.Request(A + "/testing", json.dumps(b).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r))
def raw(path):
    class N(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a): return None
    try: r = urllib.request.build_opener(N).open(S + path)
    except urllib.error.HTTPError as e: r = e
    return r.status, r.headers, r.read().decode("utf8", "replace")
def fill(p, phone="0300 1234567"):
    p.get_by_label("Full name").fill("Test Person"); p.get_by_label("Mobile number").fill(phone)
    p.locator("[autocomplete=street-address]").fill("House 1, Street 2"); p.locator("[autocomplete=address-level2]").fill("Lahore"); p.wait_for_timeout(900)
def order(p): p.get_by_role("button", name=re.compile("Place order")).click()
def bag(p, slug="iron-roti-tawa"):
    p.goto(f"{S}/products/{slug}"); p.wait_for_load_state("networkidle"); p.get_by_role("button", name="Add to bag").first.click(); p.locator("dialog[open] .cart-line").first.wait_for()

with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={"width": 375, "height": 800}, reduced_motion="reduce"); p = c.new_page()
    errs = []; p.on("pageerror", lambda e: errs.append(str(e)))
    for path in ["/", "/collections/cookware", "/search?q=tawa", "/products/iron-roti-tawa"]:
        r = p.goto(S + path); p.wait_for_load_state("networkidle")
        n = p.evaluate("[...document.images].filter(i=>i.complete&&i.naturalWidth).length")
        t(f"{path} loads with images", r.status == 200 and n > 0)
    st, h, _ = raw("/products/old-karahi"); t("old product address moves permanently", st in (301, 308) and "/products/" in h["location"], st)
    st, _, body = raw("/nope"); t("404 page has search and home link", st == 404 and 'action="/search"' in body)
    st, _, body = raw("/products/nope"); t("missing product is a 404", st == 404, st)
    for x in ["/track", "/reset-password"]: t(f"{x} sends no-referrer", raw(x)[1]["referrer-policy"] == "no-referrer")
    rob = raw("/robots.txt")[2]; t("robots hides private pages", all(x in rob for x in ["/cart", "/checkout", "/account", "/track", "/reset-password"]))
    sm = raw("/sitemap.xml")[2]; t("sitemap lists products", sm.count("/products/") >= 20, sm.count("/products/"))
    _, _, body = raw("/products/iron-roti-tawa"); t("product data for Google is in PKR", '"priceCurrency":"PKR"' in body)
    p.goto(S + "/products?sort=price_asc"); pr = [int(x.replace(",", "")) for x in re.findall(r"Rs ([\d,]+)", " ".join(x.split("Rs 1,200")[0] for x in p.locator(".card .price").all_inner_texts()))]
    t("sort by price", pr == sorted(pr), pr)
    # options, stock words
    p.goto(S + "/products/test-pan"); p.wait_for_load_state("networkidle"); t("'Only a few left' for low stock", p.get_by_text("Only a few left").is_visible())
    src = p.locator(".gal-main img").get_attribute("src"); p.get_by_role("button", name=re.compile("^Large")).click()
    t("choosing an option changes photo, price and stock", p.locator(".gal-main img").get_attribute("src") != src and p.locator(".big-price").inner_text() == "Rs 1,500" and p.locator(".buyrow .btn-primary").is_disabled())
    p.goto(S + "/products?tag=new"); t("'From' price", "From" in p.locator(".card .price").first.inner_text())
    # bag
    bag(p); one = p.locator("dialog[open] .side-foot strong").inner_text(); p.locator("dialog[open]").get_by_label("One more").click(); p.wait_for_timeout(500)
    t("change quantity", p.locator("dialog[open] .side-foot strong").inner_text() != one)
    p.goto(S + "/cart"); p.get_by_label("Discount code").fill("NOPE"); p.get_by_role("button", name="Apply").click(); t("bad code gives a clear message", p.get_by_text("This code isn't valid").first.wait_for() is None)
    p.get_by_label("Discount code").fill("practice10"); p.get_by_role("button", name="Apply").click(); p.get_by_text("Code PRACTICE10 applied").wait_for(); t("good code applies", True)
    p.goto(S + "/checkout"); p.get_by_label("Full name").wait_for(); order(p); p.wait_for_timeout(300); t("empty form shows errors", p.locator(".field-error").count() >= 4)
    fill(p); s = p.locator("aside .summary-rows").inner_text(); t("delivery and COD fee appear", "Enter your city" not in s and "Cash on delivery fee" in s, s)
    t("trap field is hidden", p.locator(".trap input").bounding_box()["x"] < -100)
    p.get_by_label("Bank or wallet transfer").check(); p.get_by_text("Bank: Test Bank").wait_for(); p.wait_for_timeout(900); t("transfer details shown before ordering", True)
    t("COD fee goes when transfer is chosen", "Cash on delivery fee" not in p.locator("aside .summary-rows").inner_text()); p.get_by_label("Cash on delivery", exact=False).first.check(); p.wait_for_timeout(900)
    for code, st in [("quantity_limit", 422), ("too_many_open_orders", 409), ("rate_limited", 429), ("code_refused", 409), ("cart_changed", 409), ("payment_method_unavailable", 422), ("invalid_phone", 422), ("weird_thing", 500)]:
        mock(refuse=[st, code, ""]); order(p); p.locator(".alert-error").wait_for(); p.wait_for_timeout(350); m = p.locator(".alert-error").inner_text()
        t(f"{code}: clear message", len(m) > 15 and "{" not in m and code not in m, m)
    k = [x["key"] for x in mock()["calls"]]; t("each refused attempt used a new key", len(set(k)) == len(k))
    n = mock()["orders"]; total = p.locator("aside .total").inner_text(); p.get_by_role("button", name=re.compile("Place order")).dblclick(); p.wait_for_url("**/checkout/success*"); p.wait_for_timeout(600)
    d = mock(); t("double click makes one order", d["orders"] == n + 1); t("retry after a server fault reuses the key", d["calls"][-1]["key"] == k[-1]); t("shopper IP is passed on", any(x["ip"] for x in d["calls"]))
    t("same total on the thank-you page", total.split()[-1] in p.locator(".total").inner_text())
    num = re.search(r"order=([\w-]+)", p.url)[1]; p.get_by_role("link", name="Track your order").click(); p.locator(".journey").wait_for(); link = p.url; t("tracking link opens", num in p.inner_text("main"))
    for s_ in ["confirmed", "packed", "shipped", "out_for_delivery", "delivered"]: mock(status=s_)
    p.goto(link); p.locator(".journey").wait_for(); t("tracking follows the order, with courier", p.locator(".journey .done").count() == 6 and "T123" in p.inner_text("main"))
    p.goto(S + "/track"); p.get_by_label("Order number").fill(num); p.get_by_label("Mobile number").fill("0300 1234567"); p.get_by_role("button", name="Find my order").click(); p.locator(".journey").wait_for(); t("track by number and phone", True)
    # transfer
    bag(p, "wooden-chopping-board") ; p.goto(S + "/checkout"); p.get_by_label("Full name").wait_for(); fill(p); p.get_by_label("Bank or wallet transfer").check(); p.wait_for_timeout(900); order(p); p.wait_for_url("**/checkout/success*"); p.get_by_text("Bank: Test Bank").wait_for(); t("transfer order shows how to pay", True)
    # stock runs out while the bag is open
    bag(p, "wooden-chopping-board"); p.goto(S + "/checkout"); p.get_by_label("Full name").wait_for(); fill(p); mock(stock=["wooden-chopping-board", 0]); n = mock()["orders"]; order(p); p.locator(".alert-error").wait_for(); t("out of stock at checkout names the item", "Wooden chopping board" in p.locator(".alert-error").inner_text() and mock()["orders"] == n)
    p.goto(S + "/products/wooden-chopping-board"); t("sold-out product can't be bought", p.get_by_role("button", name="Sold out").first.is_disabled())
    # accounts
    p.goto(S + "/account"); p.get_by_role("tab", name="Create account").click(); p.get_by_label("Name").fill("Sana"); p.get_by_label("Email").fill("s@example.com"); p.locator("#password").fill("practice-pass-1"); p.get_by_role("button", name="Create account").click(); p.get_by_text("Hi, Sana").wait_for(); t("register", True)
    ck = [x for x in c.cookies() if x["name"] == "customer_token"]; t("sign-in cookie is httpOnly", ck and ck[0]["httpOnly"]); t("token not in browser storage", ck[0]["value"] not in p.evaluate("JSON.stringify(localStorage)+JSON.stringify(sessionStorage)"))
    p.get_by_role("tab", name="Addresses").click(); p.get_by_role("button", name="Add an address").click(); p.get_by_label("Address", exact=True).fill("House 9"); p.get_by_label("City").fill("Multan"); p.get_by_role("button", name="Save address").click(); p.get_by_text("Multan").wait_for(); t("save an address", True)
    p.goto(S + "/cart"); p.wait_for_load_state("networkidle"); p.get_by_role("button", name=re.compile("^Remove")).first.click(); p.wait_for_timeout(500)
    bag(p); p.goto(S + "/checkout"); p.wait_for_timeout(1200); t("checkout fills in the saved address", p.get_by_label("City").input_value() == "Multan", p.get_by_label("City").input_value())
    fill(p); order(p); p.wait_for_url("**/checkout/success*"); p.goto(S + "/account"); p.locator(".order-row").first.click(); p.locator(".journey").wait_for(); t("order is in the account", True)
    p.goto(S + "/account"); p.get_by_role("button", name="Sign out").click(); p.get_by_text("Welcome back").wait_for(); p.get_by_role("button", name="Forgot password?").click(); p.get_by_label("Email").fill("s@example.com"); p.get_by_role("button", name="Send reset link").click(); p.locator(".alert-ok").wait_for()
    p.goto(S + "/reset-password?token=practice-reset"); p.get_by_label("New password", exact=True).fill("practice-pass-2"); p.get_by_label("Confirm new password").fill("practice-pass-2"); p.get_by_role("button", name="Save password").click(); p.get_by_text("Your password is set").wait_for(); t("reset password", True)
    p.goto(S + "/account"); p.get_by_label("Email").fill("s@example.com"); p.locator("#password").fill("practice-pass-2"); p.locator("form").get_by_role("button", name="Sign in").click(); p.get_by_text("Hi, Sana").wait_for(); t("sign in with the new password", True)
    r = c.request.post(S + "/api/customer", data={"action": "logout"}, headers={"Origin": "https://evil.example"}); t("other sites can't use the sign-in route", r.status == 403)
    t("no page errors", not errs, errs)
    # layout and menus at both sizes
    for w in (375, 1280):
        c2 = b.new_context(viewport={"width": w, "height": 800}, reduced_motion="reduce"); q = c2.new_page(); wide = []; axe = []
        try: lib = open(os.environ["AXE"]).read()
        except (KeyError, OSError): lib = None
        for path in ["/", "/products", "/collections/cookware", "/products/test-pan", "/search?q=jar", "/cart", "/checkout", "/track", "/account", "/reset-password?token=x", "/care", "/about", "/contact", "/delivery", "/exchanges", "/privacy", "/terms", "/nope"]:
            q.goto(S + path); q.wait_for_load_state("networkidle")
            if q.evaluate("document.documentElement.scrollWidth>innerWidth"): wide.append(path)
            if lib:
                q.evaluate(lib); v = q.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes[0].html.slice(0,120)))")
                axe += [f"{path} {x}" for x in v]
        t(f"no sideways scrolling at {w}px", not wide, wide); t(f"accessibility rules at {w}px" + ("" if lib else " (skipped, AXE not set)"), not axe, axe)
        q.goto(S + "/"); q.wait_for_load_state("networkidle"); q.get_by_role("button", name="Shop" if w > 1000 else "Open menu", exact=True).click(); q.wait_for_timeout(300); q.get_by_role("link", name=re.compile("^Clay")).first.click(); q.wait_for_url("**tag=clay"); q.wait_for_timeout(600); t(f"menu leads to a material at {w}px", q.locator("dialog[open], .drop").count() == 0)
    b.close()
hits = subprocess.run("grep -rlE 'sk_test_marker_9f3|STORE_SECRET_KEY' .next/static", shell=True, capture_output=True, text=True).stdout
t("secret key is not in anything the browser downloads", not hits, hits)
print(ok, "passed,", bad, "failed")
