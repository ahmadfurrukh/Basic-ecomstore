import type { Metadata } from "next";

import { Article } from "@/components/article";
import { whatsappLink } from "@/lib/format";
import { loadStore } from "@/lib/server";

export const metadata: Metadata = { title: "Contact", description: "Call or email us." };

export default async function Contact() {
  const store = await loadStore();
  const phone = store?.contact_phone;
  const email = store?.contact_email;
  const whatsapp = store ? whatsappLink(store.whatsapp_number) : null;
  return (
    <Article title="Contact us">
      <p>Have your order number ready if you are asking about an order.</p>
      {phone && (
        <>
          <h2>Phone</h2>
          <p><a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></p>
        </>
      )}
      {email && (
        <>
          <h2>Email</h2>
          <p><a href={`mailto:${email}`}>{email}</a></p>
        </>
      )}
      {whatsapp && (
        <>
          <h2>WhatsApp</h2>
          <p>
            <a href={whatsapp}>Send us a message</a>
          </p>
        </>
      )}
      {store?.address && (
        <>
          <h2>Address</h2>
          <p>{store.address}</p>
        </>
      )}
      {store?.hours && (
        <>
          <h2>Hours</h2>
          <p className="pre">{store.hours}</p>
        </>
      )}
    </Article>
  );
}
