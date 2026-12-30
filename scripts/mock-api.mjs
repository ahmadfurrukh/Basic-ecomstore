// A small pretend Commerce API for practice and tests. It keeps everything in memory and forgets it when you stop it.
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

import { describe } from "./describe.mjs";

const DIR = new URL("../store-setup/", import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name, DIR), "utf8"));

export function startMockApi({ port = 4010, filled = true, quiet = true, testing = false } = {}) {
  const base = `http://localhost:${port}`;
  const details = read("store.json");
  const files = new Map();
  const media = new Map();
  const db = { categories: [], products: [], carts: new Map(), orders: [], attempts: new Map(), settings: {}, customers: [], sessions: new Map(), refuse: null, calls: [] };
  const uuid = () => randomUUID();

  const picture = (id) => {
    const m = media.get(id);
    return m ? { id, alt_text: m.alt_text, width: 900, height: 900, urls: { 900: `${base}/files/${id}` } } : null;
  };
  const addMedia = (bytes, alt) => {
    const id = uuid();
    files.set(id, bytes);
    media.set(id, { id, alt_text: alt, status: "ready", error: null });
    return id;
  };
  const makeProduct = (input) => {
    const id = uuid();
    const product = {
      ...input,
      id,
      created: db.products.length,
      variants: input.variants.map((v) => ({ ...v, id: uuid(), stock: v.opening_stock ?? 0 })),
    };
    db.products.push(product);
    return product;
  };
  if (filled) {
    Object.assign(db.settings, {
      contact_phone: details.contact_phone,
      contact_email: details.contact_email,
      whatsapp_number: details.whatsapp_number,
      flat_shipping_paisa: details.delivery_fee_rs * 100,
      free_shipping_over_paisa: details.free_delivery_over_rs * 100,
      cod_enabled: true,
    });
    const ids = {};
    for (const c of details.categories) {
      const image = addMedia(readFileSync(new URL(`images/${c.image}`, DIR)), c.name);
      ids[c.key] = uuid();
      db.categories.push({ id: ids[c.key], name: c.name, slug: c.slug, description: c.description, image_media_id: image });
    }
    for (const p of read("products.json").reverse())
      makeProduct({
        name: p.name,
        slug: p.slug,
        status: "live",
        tags: p.tags,
        short_description: p.short_description,
        description: describe(p),
        category_ids: [ids[p.category]],
        media_ids: [addMedia(readFileSync(new URL(`images/${p.image}`, DIR)), p.alt)],
        variants: [{ sku: p.sku, price_paisa: p.price_rs * 100, opening_stock: 10 }],
      });
    // Extra cases for the automatic tests: a product with choices, one sold out, one nearly gone, a sale and a transfer.
    if (testing) {
      const pic = (n) => addMedia(readFileSync(new URL(`images/${read("products.json")[n].image}`, DIR)), `Photo ${n}`);
      const media_ids = [pic(0), pic(1)];
      makeProduct({
        name: "Test pan", slug: "test-pan", status: "live", tags: ["iron", "new"], short_description: "Only for tests.", description: "<p>Test.</p>", category_ids: [Object.values(ids)[0]], media_ids,
        options: [{ name: "Size", values: ["Small", "Large"] }],
        variants: [
          { sku: "T-S", price_paisa: 100000, compare_at_paisa: 120000, opening_stock: 2, option_values: ["Small"], image_media_id: media_ids[0] },
          { sku: "T-L", price_paisa: 150000, opening_stock: 0, option_values: ["Large"], image_media_id: media_ids[1] },
        ],
      });
      db.products[0].variants[0].stock = 0;
      Object.assign(db.settings, { transfer: true, manual_transfer_instructions: "Bank: Test Bank\nAccount: 0000 0000", cod_fee_paisa: 5000 });
    }
  }

  const summary = (p) => ({
    id: p.id, name: p.name, slug: p.slug, brand: "", tags: p.tags ?? [], compare_at_paisa: p.variants[0].compare_at_paisa ?? null,
    min_price_paisa: p.variants[0].price_paisa, max_price_paisa: p.variants.at(-1).price_paisa,
    available: p.variants.some((v) => v.stock > 0), image: picture(p.media_ids?.[0]),
  });
  const full = (p) => ({
    id: p.id, name: p.name, slug: p.slug, brand: "", product_type: "", tags: p.tags ?? [], options: p.options ?? [], category_ids: p.category_ids ?? [],
    short_description: p.short_description ?? "", description: p.description ?? "", seo_title: p.seo_title ?? "", seo_description: p.seo_description ?? "",
    images: (p.media_ids ?? []).map(picture).filter(Boolean),
    variants: p.variants.map((v) => ({
      id: v.id, sku: v.sku ?? null, option_values: v.option_values ?? [], price_paisa: v.price_paisa, compare_at_paisa: v.compare_at_paisa ?? null, image_media_id: v.image_media_id ?? null, available_quantity: null,
      availability: v.stock === 0 ? "out" : v.stock <= 3 ? "low" : "in_stock",
    })),
  });
  const quote = (cart) => {
    const lines = [...cart.items].map(([variantId, quantity]) => {
      const p = db.products.find((x) => x.variants.some((v) => v.id === variantId));
      const v = p.variants.find((x) => x.id === variantId);
      return {
        variant_id: v.id, product_id: p.id, product_name: p.name, product_slug: p.slug, option_values: v.option_values ?? [], quantity,
        unit_price_paisa: v.price_paisa, list_price_paisa: v.price_paisa, line_total_paisa: v.price_paisa * quantity, enough_stock: v.stock >= quantity,
      };
    });
    const subtotal = lines.reduce((sum, l) => sum + l.line_total_paisa, 0);
    const shipping = !lines.length || !cart.city || subtotal >= db.settings.free_shipping_over_paisa ? 0 : db.settings.flat_shipping_paisa;
    const cod = lines.length && (cart.payment_method ?? "cod") === "cod" ? (db.settings.cod_fee_paisa ?? 0) : 0;
    const off = cart.code === "PRACTICE10" ? Math.round(subtotal / 10) : 0;
    return {
      lines, subtotal_paisa: subtotal, list_subtotal_paisa: subtotal, shipping_paisa: shipping, total_paisa: subtotal - off + shipping + cod,
      cod_fee_paisa: cod, code_discount_paisa: off, sale_discount_paisa: 0, code: cart.code ?? null,
      code_error: cart.code && !off ? "This code isn't valid." : null, city: cart.city ?? null, phone: cart.phone ?? null, payment_method: cart.payment_method ?? null,
    };
  };

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, base);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks);
    const cors = {
      "Access-Control-Allow-Origin": req.headers.origin ?? "*",
      "Access-Control-Allow-Headers": req.headers["access-control-request-headers"] ?? "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE",
    };
    const send = (status, body, headers = {}) => {
      if (!quiet) console.log(req.method, url.pathname, status);
      res.writeHead(status, { "Content-Type": "application/json", ...cors, ...headers });
      res.end(body === undefined ? "" : JSON.stringify(body));
    };
    const fail = (status, code, message, fields = {}) => send(status, { error: { code, message, fields } });
    if (req.method === "OPTIONS") return send(204);

    const file = url.pathname.match(/^\/files\/(.+)$/);
    if (file) {
      if (req.method === "PUT") {
        files.set(file[1], raw);
        return send(200, {});
      }
      if (!files.has(file[1])) return fail(404, "not_found", "No file.");
      res.writeHead(200, { "Content-Type": "image/jpeg", ...cors });
      return res.end(files.get(file[1]));
    }
    const path = url.pathname.replace(/^\/v1\//, "");
    const route = `${req.method} ${path}`;
    const body = raw.length ? JSON.parse(raw) : {};
    const q = url.searchParams;

    if (path.startsWith("storefront/")) {
      if (!req.headers["x-store-key"]) return fail(401, "invalid_store_key", "Missing store key.");
      if (route === "GET storefront/store")
        return send(200, {
          name: details.name, currency: "PKR", address: "", hours: "", whatsapp_number: "", manual_transfer_instructions: "", contact_phone: "", contact_email: "",
          ...db.settings, payment_methods: db.settings.transfer ? ["cod", "manual_transfer"] : ["cod"],
        });
      if (route === "GET storefront/categories")
        return send(200, db.categories.map((c) => ({ ...c, type: "category", parent_id: null, seo_title: "", seo_description: "", image: picture(c.image_media_id) })));
      if (route === "GET storefront/products") {
        const category = db.categories.find((c) => c.slug === q.get("category"));
        const words = (q.get("q") ?? "").toLowerCase();
        const list = db.products.filter(
          (p) => p.status === "live" && (!q.get("category") || p.category_ids?.includes(category?.id)) && (!q.get("tag") || p.tags?.includes(q.get("tag"))) &&
            (!words || `${p.name} ${p.short_description}`.toLowerCase().includes(words)),
        );
        const price = (p) => p.variants[0].price_paisa;
        const sorts = { price_asc: (a, b) => price(a) - price(b), price_desc: (a, b) => price(b) - price(a), name: (a, b) => a.name.localeCompare(b.name) };
        list.sort(sorts[q.get("sort")] ?? ((a, b) => b.created - a.created));
        const start = Number(q.get("cursor") ?? 0);
        const limit = Number(q.get("limit") ?? 24);
        return send(200, { items: list.slice(start, start + limit).map(summary), next_cursor: start + limit < list.length ? String(start + limit) : null });
      }
      const one = path.match(/^storefront\/products\/(.+)$/);
      if (one) {
        if (one[1] === "old-karahi") return fail(404, "moved", "This product has moved.", { slug: db.products.at(testing ? -2 : -1).slug });
        const p = db.products.find((x) => x.slug === decodeURIComponent(one[1]) && x.status === "live");
        return p ? send(200, full(p)) : fail(404, "not_found", "No such product.");
      }
      if (route === "POST storefront/carts") {
        const token = uuid();
        const cart = { items: new Map() };
        db.carts.set(token, cart);
        return send(201, { token, cart: quote(cart), ...quote(cart) });
      }
      if (route === "GET storefront/orders/track") {
        const digits = (s) => (s ?? "").replace(/\D/g, "").slice(-10);
        const order = db.orders.find((o) => (q.get("token") ? o.token === q.get("token") : o.number === q.get("number") && digits(o.phone) === digits(q.get("phone"))));
        return order ? send(200, order.view) : fail(404, "not_found", "No such order.");
      }
      if (route === "POST storefront/checkout" && db.attempts.has(req.headers["idempotency-key"])) return send(201, db.attempts.get(req.headers["idempotency-key"]));
      const cart = db.carts.get(req.headers["x-cart-token"]);
      if (!cart) return fail(404, "not_found", "Your cart expired.");
      if (route === "GET storefront/cart") return send(200, quote(cart));
      if (route === "PATCH storefront/cart") {
        Object.assign(cart, body);
        return send(200, quote(cart));
      }
      if (path === "storefront/cart/items") {
        const v = db.products.flatMap((p) => p.variants).find((x) => x.id === body.variant_id);
        if (!v) return fail(404, "product_unavailable", "That product isn't available.");
        if (body.quantity > v.stock) return fail(409, "out_of_stock", `Only ${v.stock} left.`, { [v.id]: `Only ${v.stock} left.` });
        if (body.quantity > 0) cart.items.set(v.id, body.quantity);
        else cart.items.delete(v.id);
        return send(200, quote(cart));
      }
      if (route === "POST storefront/checkout") {
        if (!req.headers["idempotency-key"]) return fail(400, "invalid_request", "Missing Idempotency-Key.");
        db.calls.push({ key: req.headers["idempotency-key"], ip: req.headers["x-shopper-ip"] ?? null });
        if (db.refuse) {
          const [status, code, message] = db.refuse;
          db.refuse = null;
          return fail(status, code, message);
        }
        if (body.website) return fail(400, "refused", "This order was refused.");
        if (!/^(\+?92|0)?3\d{9}$/.test((body.phone ?? "").replace(/[\s-]/g, ""))) return fail(422, "invalid_phone", "Enter a Pakistani mobile number.", { phone: "Check the number." });
        Object.assign(cart, { city: body.city, phone: body.phone, payment_method: body.payment_method });
        const totals = quote(cart);
        if (!totals.lines.length) return fail(409, "cart_changed", "Your cart is empty.");
        const missing = totals.lines.filter((l) => !l.enough_stock);
        if (missing.length) return fail(409, "out_of_stock", "Some items don't have enough stock.", Object.fromEntries(missing.map((l) => [l.variant_id, "Not enough left."])));
        for (const line of totals.lines) db.products.flatMap((p) => p.variants).find((v) => v.id === line.variant_id).stock -= line.quantity;
        const number = `CHULHA-${1001 + db.orders.length}`;
        const now = new Date().toISOString();
        const token = uuid();
        db.orders.push({
          number, token, phone: body.phone, customer: db.sessions.get((req.headers.authorization ?? "").slice(7)),
          view: {
            ...totals, number, city: body.city, payment_method: body.payment_method, payment_status: "unpaid", fulfillment_status: "new", placed_at: now,
            courier: "", tracking_number: "", tracking_url: "", steps: [{ at: now, status: "new" }],
            items: totals.lines.map((l) => ({ product_name: l.product_name, quantity: l.quantity, line_total_paisa: l.line_total_paisa, variant_name: "" })),
          },
        });
        const done = { number, tracking_token: token, total_paisa: totals.total_paisa, payment_method: body.payment_method, payment_status: "unpaid", manual_transfer_instructions: body.payment_method === "manual_transfer" ? db.settings.manual_transfer_instructions : "" };
        db.attempts.set(req.headers["idempotency-key"], done);
        db.carts.delete(req.headers["x-cart-token"]);
        return send(201, done);
      }
    }

    if (path.startsWith("customer/")) {
      if (!req.headers["x-store-key"]) return fail(401, "invalid_store_key", "Missing store key.");
      const view = (c) => ({ name: c.name, email: c.email, phone: "", created_at: c.created_at });
      const enter = (c, status = 200) => {
        const token = uuid();
        db.sessions.set(token, c);
        return send(status, { token, profile: view(c), needs_email_confirmation: false });
      };
      const known = db.customers.find((c) => c.email === (body.email ?? "").toLowerCase());
      if (route === "POST customer/register") {
        if (known) return send(202, { token: null, profile: null, needs_email_confirmation: true });
        const c = { name: body.name, email: body.email.toLowerCase(), password: body.password, addresses: [], created_at: new Date().toISOString() };
        db.customers.push(c);
        return enter(c, 201);
      }
      if (route === "POST customer/login") return known?.password === body.password ? enter(known) : fail(401, "invalid_credentials", "The email or password is wrong.");
      if (route === "POST customer/password/forgot") {
        if (known) known.reset = "practice-reset";
        return send(204);
      }
      if (route === "POST customer/password/reset") {
        const c = db.customers.find((x) => x.reset && x.reset === body.token);
        if (!c) return fail(400, "invalid_token", "This link has expired. Ask for a new one.");
        Object.assign(c, { password: body.password, reset: null });
        return send(204);
      }
      const token = (req.headers.authorization ?? "").slice(7);
      const me = db.sessions.get(token);
      if (!me) return fail(401, "unauthenticated", "Please sign in.");
      if (route === "POST customer/logout") return db.sessions.delete(token), send(204);
      if (path === "customer/me") return send(200, view(req.method === "PATCH" ? Object.assign(me, { name: body.name }) : me));
      if (path === "customer/addresses") {
        if (req.method === "GET") return send(200, me.addresses);
        me.addresses.push({ ...body, id: uuid() });
        return send(201, me.addresses.at(-1));
      }
      const address = path.match(/^customer\/addresses\/(.+)$/);
      if (address) {
        const at = me.addresses.findIndex((a) => a.id === address[1]);
        if (at < 0) return fail(404, "not_found", "No such address.");
        if (req.method === "DELETE") return me.addresses.splice(at, 1), send(204);
        return send(200, Object.assign(me.addresses[at], body));
      }
      const mine = db.orders.filter((o) => o.customer === me).reverse();
      if (path === "customer/orders") return send(200, { items: mine.map((o) => o.view), total: mine.length, limit: 20, offset: 0 });
      const order = mine.find((o) => `customer/orders/${o.number}` === decodeURIComponent(path));
      return order ? send(200, order.view) : fail(404, "not_found", "No such order.");
    }

    // Lets the automatic tests move an order along or make the next checkout fail.
    if (testing && route === "POST testing") {
      if (body.refuse) db.refuse = body.refuse;
      if (body.status) {
        const o = db.orders.at(-1);
        o.view.fulfillment_status = body.status;
        o.view.steps.push({ at: new Date().toISOString(), status: body.status });
        if (body.status === "shipped") Object.assign(o.view, { courier: "Test Courier", tracking_number: "T123", tracking_url: "https://example.com/T123" });
      }
      if (body.stock) db.products.find((p) => p.slug === body.stock[0]).variants[0].stock = body.stock[1];
      return send(200, { calls: db.calls, orders: db.orders.length });
    }

    // The dashboard side, just enough to practise `npm run load-store`.
    const session = { active_store_id: "s1", csrf_token: "practice", permissions: [], two_step_required: false, stores: [{ id: "s1", name: details.name, role: "owner", slug: "chulha" }], user: {} };
    if (route === "POST auth/login") return send(200, session, { "Set-Cookie": "session=practice; HttpOnly; Path=/" });
    if (path.startsWith("admin/") || path === "auth/logout") {
      if (req.headers.cookie !== "session=practice") return fail(401, "not_signed_in", "Sign in first.");
      if (req.method !== "GET" && req.headers["x-csrf-token"] !== "practice") return fail(403, "csrf", "Missing CSRF token.");
      if (path === "auth/logout") return send(204);
      if (route === "PATCH admin/settings") return send(200, Object.assign(db.settings, body));
      if (route === "GET admin/categories") return send(200, db.categories);
      if (route === "POST admin/categories") {
        db.categories.push({ ...body, id: uuid() });
        return send(201, db.categories.at(-1));
      }
      if (route === "GET admin/products") return send(200, { items: db.products, total: db.products.length, limit: 100, offset: 0 });
      if (route === "POST admin/products") return send(201, makeProduct(body));
      if (route === "POST admin/media/uploads") {
        const id = uuid();
        media.set(id, { id, alt_text: "", status: "pending", error: null });
        return send(201, { media: media.get(id), upload_url: `${base}/files/${id}` });
      }
      const m = path.match(/^admin\/media\/([^/]+)(\/complete)?$/);
      if (m && media.has(m[1])) {
        const item = media.get(m[1]);
        if (m[2]) item.status = "processing";
        else if (req.method === "PATCH") Object.assign(item, body);
        else item.status = "ready";
        return send(200, item);
      }
    }
    return fail(404, "not_found", "Practice mode doesn't have this part.");
  });
  return new Promise((done) => server.listen(port, () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await startMockApi({ port: Number(process.argv[2] ?? 4010), filled: process.argv[3] !== "empty", quiet: false, testing: process.argv[3] === "testing" });
