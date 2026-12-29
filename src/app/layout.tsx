import type { Metadata, Viewport } from "next";
import { Inter, Italiana, Urbanist } from "next/font/google";

import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { loadCategories, loadStore } from "@/lib/server";
import { site } from "@/site.config";

import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });
// Only for the wordmark.
const brandBold = Urbanist({ subsets: ["latin"], weight: "700", variable: "--font-brand-bold" });
const brandFine = Italiana({ subsets: ["latin"], weight: "400", variable: "--font-brand-fine" });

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

export const viewport: Viewport = { themeColor: "#a1a483", width: "device-width", initialScale: 1 };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [store, categories] = await Promise.all([loadStore(), loadCategories()]);
  return (
    <html lang="en" className={`${sans.variable} ${brandBold.variable} ${brandFine.variable}`}>
      <body>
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
