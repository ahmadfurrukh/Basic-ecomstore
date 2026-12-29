import type { PublicCategory, PublicStore } from "@commerce/sdk";
import Link from "next/link";

import { whatsappLink } from "@/lib/format";
import { site } from "@/site.config";

import { Brand } from "./brand";
import { WhatsAppIcon } from "./icons";

export function Footer({ store, categories }: { store: PublicStore | null; categories: PublicCategory[] }) {
  const name = store?.name ?? "Our store";
  const whatsapp = store ? whatsappLink(store.whatsapp_number) : null;
  const phone = store?.contact_phone ? `tel:${store.contact_phone.replace(/\s/g, "")}` : null;
  const contact = whatsapp ?? (store?.contact_email ? `mailto:${store.contact_email}` : phone);
  const topLevel = categories.filter((category) => category.parent_id === null).slice(0, 6);
  const social = (["facebook", "instagram"] as const).filter((network) => site.social[network]);
  return (
    <>
      <footer className="site-footer">
        <div className="container">
          {/* With no contact details in the dashboard yet, there's nobody to get in touch with, so offer tracking. */}
          {contact ? (
            <div className="footer-ask">
              <h2>Have a question?</h2>
              <p>Ask us about a product, delivery or your order, and we&apos;ll get back to you.</p>
              <a
                href={contact}
                className="btn btn-dark btn-cta"
                {...(whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                Get in touch
              </a>
            </div>
          ) : (
            <div className="footer-ask">
              <h2>Already ordered?</h2>
              <p>Enter your order number and phone number to see where your parcel is.</p>
              <Link href="/track" className="btn btn-dark btn-cta">
                Track order
              </Link>
            </div>
          )}

          {store && (store.contact_phone || store.contact_email || store.address || store.hours) && (
            <address className="footer-contact">
              {phone && <a href={phone}>{store.contact_phone}</a>}
              {store.contact_email && <a href={`mailto:${store.contact_email}`}>{store.contact_email}</a>}
              {store.address && <span>{store.address}</span>}
              {store.hours && <span className="pre">{store.hours}</span>}
            </address>
          )}

          <p className="footer-legal">
            © {new Date().getFullYear()} {name}. Prices in PKR.
          </p>

          <div className="footer-base">
            <Link href="/">
              <Brand name={name} />
            </Link>
            <nav aria-label="Footer">
              <Link href="/products">All products</Link>
              {topLevel.map((category) => (
                <Link key={category.id} href={`/collections/${category.slug}`}>
                  {category.name}
                </Link>
              ))}
              <Link href="/track">Track order</Link>
              <Link href="/account">My account</Link>
            </nav>
            {social.length > 0 && (
              <div className="footer-social">
                {social.map((network) => (
                  <a key={network} href={site.social[network]} target="_blank" rel="noopener noreferrer" aria-label={network}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/design/${network}.svg`} alt="" width={43} height={45} />
                  </a>
                ))}
              </div>
            )}
          </div>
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
