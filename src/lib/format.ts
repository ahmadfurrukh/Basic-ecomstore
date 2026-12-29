import type { PublicImage } from "@commerce/sdk";

/** Amounts arrive as whole paisa: 150000 is Rs 1,500. Only ever display what the API sent. */
export function rupees(paisa: number): string {
  const value = paisa / 100;
  return `Rs ${value.toLocaleString("en-PK", { maximumFractionDigits: Number.isInteger(value) ? 0 : 2 })}`;
}

/** Every processed width of an image, for <img srcSet>. Not every width exists on every image. */
export function srcSet(image: PublicImage): string {
  return Object.entries(image.urls)
    .map(([width, url]) => `${url} ${width}w`)
    .join(", ");
}

/** The smallest version at least `min` pixels wide, for a plain src. */
export function imageUrl(image: PublicImage, min = 600): string {
  const widths = Object.keys(image.urls)
    .map(Number)
    .sort((a, b) => a - b);
  const width = widths.find((w) => w >= min) ?? widths[widths.length - 1];
  return image.urls[String(width)] ?? "";
}

const STATUS_LABELS: Record<string, string> = {
  new: "Order received",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
  failed_delivery: "Delivery failed",
  unpaid: "Unpaid",
  awaiting_verification: "Awaiting payment check",
  paid: "Paid",
  partially_refunded: "Partly refunded",
  refunded: "Refunded",
  cod: "Cash on delivery",
  manual_transfer: "Bank or wallet transfer",
};

/** A shopper-friendly label for a status or payment method code. Unknown codes are shown tidied up. */
export function label(code: string): string {
  return STATUS_LABELS[code] ?? code.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}

export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** A wa.me link for a store's WhatsApp number, or null if it has none. */
export function whatsappLink(number: string, text?: string): string | null {
  let digits = number.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) digits = `92${digits.slice(1)}`;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** The happy path of an order, for the progress bar on tracking pages. */
export const JOURNEY = ["new", "confirmed", "packed", "shipped", "out_for_delivery", "delivered"] as const;
