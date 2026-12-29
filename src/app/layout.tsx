import type { Metadata, Viewport } from "next";
import { Figtree, Rozha_One } from "next/font/google";

import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { NicheShape } from "@/components/niche";
import { loadCategories, loadStore } from "@/lib/server";
import { site } from "@/site.config";

import "./globals.css";

const display = Rozha_One({ weight: "400", subsets: ["latin"], variable: "--font-rozha" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

// Prices, stock and products change in the dashboard at any moment, and this storefront shows them at once.
// For more traffic, switch catalog pages to timed revalidation (docs/storefront-build-manual.md, 4.10).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const store = await loadStore();
  const name = store?.name ?? "Store";
  return {
    title: { default: `${name} · ${site.tagline}`, template: `%s · ${name}` },
    description: site.tagline,
  };
}

export const viewport: Viewport = { themeColor: "#0d5257", width: "device-width", initialScale: 1 };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [store, categories] = await Promise.all([loadStore(), loadCategories()]);
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <NicheShape />
        <CartProvider>
          <Header storeName={store?.name ?? "Store"} categories={categories} />
          {children}
          <Footer store={store} categories={categories} />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
