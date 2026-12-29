import type { PublicCategory, PublicStore } from "@commerce/sdk";
import Link from "next/link";

import { whatsappLink } from "@/lib/format";
import { site } from "@/site.config";

import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";

export function Footer({ store, categories }: { store: PublicStore | null; categories: PublicCategory[] }) {
  const name = store?.name ?? "Our store";
  const whatsapp = store ? whatsappLink(store.whatsapp_number) : null;
  const hasContact = Boolean(store && (store.contact_phone || whatsapp || store.contact_email || store.address || store.hours));
  const topLevel = categories.filter((category) => category.parent_id === null).slice(0, 6);
  return (
    <>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <div className="footer-brand">{name}</div>
            <p>{site.tagline}</p>
          </div>
          <div>
            <h3>Shop</h3>
            <ul>
              <li>
                <Link href="/products">All products</Link>
              </li>
              {topLevel.map((category) => (
                <li key={category.id}>
                  <Link href={`/collections/${category.slug}`}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Help</h3>
            <ul>
              <li>
                <Link href="/track">Track your order</Link>
              </li>
              <li>
                <Link href="/account">My account</Link>
              </li>
              <li>
                <Link href="/cart">Cart</Link>
              </li>
            </ul>
          </div>
          {hasContact && (
            <div>
              <h3>Contact</h3>
              <ul>
                {store?.contact_phone && (
                  <li className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                    <PhoneIcon className="icon-sm" />
                    <a href={`tel:${store.contact_phone.replace(/\s/g, "")}`}>{store.contact_phone}</a>
                  </li>
                )}
                {whatsapp && (
                  <li className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                    <WhatsAppIcon className="icon-sm" />
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                      WhatsApp us
                    </a>
                  </li>
                )}
                {store?.contact_email && (
                  <li className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                    <MailIcon className="icon-sm" />
                    <a href={`mailto:${store.contact_email}`}>{store.contact_email}</a>
                  </li>
                )}
                {store?.address && (
                  <li className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}>
                    <PinIcon className="icon-sm" />
                    <span>{store.address}</span>
                  </li>
                )}
                {store?.hours && (
                  <li className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}>
                    <ClockIcon className="icon-sm" />
                    <span className="pre">{store.hours}</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
        <div className="container footer-bottom">
          © {new Date().getFullYear()} {name}. Prices in PKR.
        </div>
      </footer>
      {whatsapp && (
        <a className="whatsapp-fab" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          <WhatsAppIcon />
        </a>
      )}
    </>
  );
}
