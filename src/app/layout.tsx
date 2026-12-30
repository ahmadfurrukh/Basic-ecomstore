import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { loadCategories, loadStore } from "@/lib/server";
import { site } from "@/site.config";

import "./globals.css";

const serif = localFont({ src: "../fonts/caslon.woff2", variable: "--font-serif", display: "swap", adjustFontFallback: "Times New Roman" });
const sans = localFont({ src: "../fonts/hanken.woff2", variable: "--font-sans", display: "swap", weight: "100 900" });
const urdu = localFont({ src: "../fonts/nastaliq.woff2", variable: "--font-urdu", display: "swap", preload: false, adjustFontFallback: false });

// Prices, stock and products change in the dashboard at any moment, and this storefront shows them at once.
// For more traffic, switch catalog pages to timed revalidation (docs/storefront-build-manual.md, 4.10).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const name = (await loadStore())?.name ?? site.name;
  return {
    metadataBase: new URL(site.url),
    openGraph: { siteName: name, type: "website", locale: "en_PK", images: [{ url: "/img/share.jpg", width: 1200, height: 630 }] },
    title: { default: `${name} | ${site.tagline}`, template: `%s | ${name}` },
    description: site.description,
  };
}

export const viewport: Viewport = { themeColor: "#1d201c", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [store, categories] = await Promise.all([loadStore(), loadCategories()]);
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable} ${urdu.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <CartProvider>
          <Header storeName={store?.name ?? site.name} categories={categories} />
          <div id="main">{children}</div>
          <Footer store={store} categories={categories} />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
