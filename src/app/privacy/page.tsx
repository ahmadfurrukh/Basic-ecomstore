import type { Metadata } from "next";
import Link from "next/link";

import { Article } from "@/components/article";

export const metadata: Metadata = { title: "Privacy", description: "What we collect and why." };

export default function Privacy() {
  return (
    <Article title="Privacy">
      <h2>What we collect</h2>
      <p>
        When you order, we collect your name, mobile number, delivery address, city and, if you give it, your email. If you make an
        account, we also keep your saved addresses and order history.
      </p>
      <h2>How we use it</h2>
      <p>We use it to confirm, deliver and support your order. We do not sell your details.</p>
      <h2>Who sees it</h2>
      <p>The courier gets what it needs to deliver your parcel. The services that run this website store the data for us.</p>
      <h2>On your device</h2>
      <p>This site saves your bag in your browser. If you sign in, it also sets a cookie to keep you signed in.</p>
      <h2>Your choices</h2>
      <p>
        To see, correct or delete your details, <Link href="/contact">contact us</Link>. We may need to
        keep order records for our accounts.
      </p>
    </Article>
  );
}
