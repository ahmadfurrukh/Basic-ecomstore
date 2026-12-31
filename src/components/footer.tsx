import type { PublicCategory, PublicStore } from "@commerce/sdk";
import Link from "next/link";

import { whatsappLink } from "@/lib/format";
import { site } from "@/site.config";

import { PhoneIcon } from "./icons";

export function Footer({ store, categories }: { store: PublicStore | null; categories: PublicCategory[] }) {
  const name = store?.name ?? site.name;
  const whatsapp = store ? whatsappLink(store.whatsapp_number) : null;
  const topLevel = categories.filter((category) => category.parent_id === null).slice(0, 6);
  return (
    <footer className="foot">
      <div className="foot-in pad">
        <div>
          <p className="mark">{name}<span lang="ur" dir="rtl">{site.urduName}</span></p>
          <p className="lead gap">{site.tagline}. Order online, no account needed.</p>
          {store?.contact_phone && <a className="btn btn-pale" href={`tel:${store.contact_phone.replace(/\s/g, "")}`}><PhoneIcon className="icon-sm" />Call {store.contact_phone}</a>}
          {store?.address && <p className="pre gap">{store.address}</p>}
          {store?.hours && <p className="pre gap">{store.hours}</p>}
        </div>
        <div>
          <h2 className="h4">Shop</h2>
          <ul>
            <li><Link href="/products">Everything</Link></li>
            {topLevel.map((category) => <li key={category.id}><Link href={`/collections/${category.slug}`}>{category.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="h4">Help</h2>
          <ul>
            {[["Track an order", "/track"], ["Your account", "/account"], ["Delivery and payment", "/delivery"], ["Exchanges", "/exchanges"], ["Care guides", "/care"], ["Privacy", "/privacy"], ["Terms", "/terms"]].map(([text, href]) => <li key={href}><Link href={href}>{text}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="h4">Talk to us</h2>
          <ul>
            {store?.contact_phone && <li><a href={`tel:${store.contact_phone.replace(/\s/g, "")}`}>{store.contact_phone}</a></li>}
            {whatsapp && <li><a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
            {store?.contact_email && <li><a href={`mailto:${store.contact_email}`}>{store.contact_email}</a></li>}
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/about">About us</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
