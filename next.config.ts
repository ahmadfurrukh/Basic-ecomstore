import type { NextConfig } from "next";

// Tracking and reset links carry tokens: never pass them on to other sites in the Referer header.
const noReferrer = [{ key: "Referrer-Policy", value: "no-referrer" }];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
      { source: "/track", headers: noReferrer },
      { source: "/reset-password", headers: noReferrer },
      { source: "/checkout/success", headers: noReferrer },
    ];
  },
};

export default nextConfig;
