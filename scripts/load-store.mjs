// Fills your dashboard from store-setup/: contact details, delivery charges, categories, photos and products.
// Run it with: npm run load-store
// It asks for your dashboard sign-in, uses it once, and never saves it. Products and categories that already exist are left alone,
// so it is safe to run again.
import { existsSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline";

import { describe } from "./describe.mjs";

const root = new URL("../", import.meta.url);
if (existsSync(new URL(".env.local", root))) process.loadEnvFile?.(new URL(".env.local", root));
const API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const DIR = new URL("store-setup/", root);
const store = JSON.parse(readFileSync(new URL("store.json", DIR), "utf8"));
const products = JSON.parse(readFileSync(new URL("products.json", DIR), "utf8"));
if (!API) stop("NEXT_PUBLIC_API_URL is missing. Copy .env.example to .env.local first.");

function stop(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

let hide = false;
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const write = rl._writeToOutput?.bind(rl);
if (write) rl._writeToOutput = (text) => write(hide && !text.includes("Password") ? "" : text);
const lines = rl[Symbol.asyncIterator]();
async function ask(question, secret = false) {
  process.stdout.write(question);
  hide = secret;
  const { value } = await lines.next();
  hide = false;
  if (secret) process.stdout.write("\n");
  return (value ?? "").trim();
}

const jar = new Map();
let csrf = "";
async function api(method, path, body) {
  let response;
  try {
    response = await fetch(`${API}/v1/${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(jar.size ? { Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } : {}),
        ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    stop(`Couldn't reach ${API}. Check your internet and try again.`);
  }
  for (const cookie of response.headers.getSetCookie()) {
    const [pair] = cookie.split(";");
    const at = pair.indexOf("=");
    jar.set(pair.slice(0, at), pair.slice(at + 1));
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const error = data?.error;
    const details = error?.fields ? ` ${JSON.stringify(error.fields)}` : "";
    stop(`The dashboard refused "${method} ${path}" (${response.status}): ${error?.message ?? "no reason given"}${details}`);
  }
  return data;
}

async function uploadPhoto(file, alt) {
  const bytes = readFileSync(new URL(`images/${file}`, DIR));
  const type = file.endsWith(".png") ? "image/png" : file.endsWith(".webp") ? "image/webp" : "image/jpeg";
  const { media, upload_url } = await api("POST", "admin/media/uploads", { filename: file, content_type: type, size_bytes: bytes.length });
  const put = await fetch(new URL(upload_url, API), { method: "PUT", headers: { "Content-Type": type }, body: bytes });
  if (!put.ok) stop(`Uploading ${file} failed (${put.status}).`);
  let state = await api("POST", `admin/media/${media.id}/complete`);
  for (let tries = 0; state.status !== "ready" && tries < 45; tries++) {
    if (state.status === "failed") stop(`The dashboard couldn't read ${file}: ${state.error ?? "unknown reason"}`);
    await new Promise((done) => setTimeout(done, 2000));
    state = await api("GET", `admin/media/${media.id}`);
  }
  if (state.status !== "ready") stop(`${file} is still being processed. Wait a few minutes, then run this again.`);
  if (alt) await api("PATCH", `admin/media/${media.id}`, { alt_text: alt });
  return media.id;
}

console.log(`Connecting to ${API}\nThe first request can take a minute if the server is asleep.\n`);
const email = await ask("Dashboard email: ");
const password = await ask("Password (hidden): ", true);
let session = await api("POST", "auth/login", { email, password });
csrf = session.csrf_token;
if (session.two_step_required) {
  session = await api("POST", "auth/login/verify-code", { code: await ask("Two-step code: ") });
  csrf = session.csrf_token ?? csrf;
}
if (!session.stores?.length) stop("This account has no store yet. Ask the platform admin to create one and invite you.");
let chosen = session.stores[0];
if (session.stores.length > 1) {
  session.stores.forEach((s, i) => console.log(`  ${i + 1}. ${s.name}`));
  chosen = session.stores[Number(await ask("Which store? Number: ")) - 1];
  if (!chosen) stop("That isn't one of the numbers.");
}
if (session.active_store_id !== chosen.id) {
  const next = await api("POST", "auth/session/active-store", { store_id: chosen.id });
  csrf = next?.csrf_token ?? csrf;
}

const stock = Number((await ask("\nHow many of each product do you have in stock? [0]: ")) || 0);
if (!Number.isInteger(stock) || stock < 0) stop("Enter a whole number.");
const live = /^y/i.test(await ask("Show the products to shoppers now? (y/N, N saves them as drafts): "));

console.log(`\nThis will change "${chosen.name}":`);
console.log(`  Contact: ${store.contact_phone}, ${store.contact_email}`);
console.log(`  Delivery: Rs ${store.delivery_fee_rs}, free over Rs ${store.free_delivery_over_rs}. Cash on delivery: ${store.cash_on_delivery ? "on" : "off"}`);
console.log(`  Products: up to ${products.length}, ${live ? "live" : "as drafts"}, ${stock} of each in stock`);
if (!/^y/i.test(await ask("Go ahead? (y/N): "))) stop("Nothing was changed.");

const settings = {
  contact_phone: store.contact_phone,
  contact_email: store.contact_email,
  flat_shipping_paisa: store.delivery_fee_rs * 100,
  free_shipping_over_paisa: store.free_delivery_over_rs * 100,
  cod_enabled: store.cash_on_delivery,
};
// Blank answers in store.json leave whatever the dashboard already has.
if (store.whatsapp_number) settings.whatsapp_number = store.whatsapp_number;
if (store.address) settings.address = store.address;
if (store.hours) settings.hours = store.hours;
if (store.bank_transfer) {
  settings.manual_transfer_enabled = true;
  settings.manual_transfer_instructions = store.bank_transfer_instructions;
}
await api("PATCH", "admin/settings", settings);
console.log("Contact and delivery details saved.");

const existing = await api("GET", "admin/categories");
const categoryIds = {};
for (const category of store.categories) {
  const found = existing.find((c) => c.slug === category.slug);
  if (found) {
    categoryIds[category.key] = found.id;
    console.log(`Category already there: ${category.name}`);
    continue;
  }
  const image = await uploadPhoto(category.image, category.name);
  const made = await api("POST", "admin/categories", {
    name: category.name,
    slug: category.slug,
    description: category.description,
    image_media_id: image,
    is_visible: true,
  });
  categoryIds[category.key] = made.id;
  console.log(`Category added: ${category.name}`);
}

const slugs = new Set();
for (let offset = 0; ; offset += 100) {
  const page = await api("GET", `admin/products?limit=100&offset=${offset}`);
  page.items.forEach((p) => slugs.add(p.slug));
  if (offset + page.items.length >= page.total || page.items.length === 0) break;
}
let added = 0;
// Last one first, so the first product in the file is the newest and leads the shop.
for (const product of [...products].reverse()) {
  if (slugs.has(product.slug)) {
    console.log(`Already there: ${product.name}`);
    continue;
  }
  const image = await uploadPhoto(product.image, product.alt);
  await api("POST", "admin/products", {
    name: product.name,
    slug: product.slug,
    short_description: product.short_description,
    description: describe(product),
    category_ids: [categoryIds[product.category]],
    media_ids: [image],
    tags: product.tags,
    status: live ? "live" : "draft",
    seo_title: product.name,
    seo_description: product.short_description,
    variants: [{ sku: product.sku, price_paisa: product.price_rs * 100, opening_stock: stock, option_values: [] }],
  });
  added++;
  console.log(`Added: ${product.name}, Rs ${product.price_rs}`);
}
await api("POST", "auth/logout");
console.log(`\nDone. ${added} products added.${stock === 0 ? " They show as sold out until you add stock in the dashboard." : ""}`);
process.exit(0);
