/**
 * What a shopper reads for each error code the API can send. The API's own sentence comes first when it adds something
 * useful, such as how many are left. Codes never change, so everything branches on them and nothing raw is ever shown.
 */
const MESSAGES: Record<string, string> = {
  out_of_stock: "There isn't enough stock for that quantity. Lower it and try again.",
  product_unavailable: "That item is no longer available.",
  cart_changed: "Something in your bag changed. Check the new total, then order again.",
  code_refused: "That discount code can't be used on this order.",
  invalid_phone: "Enter a Pakistani mobile number, like 0300 1234567.",
  payment_method_unavailable: "That way of paying isn't available right now. Please choose another.",
  quantity_limit: "That is more than we can sell in one order. Lower the quantity and try again.",
  too_many_open_orders: "This number already has several open orders. Please wait for one to arrive, or contact us.",
  rate_limited: "Too many tries in a short time. Please wait a few minutes and try again.",
  not_found: "We couldn't find that.",
  network: "We couldn't reach the shop. Check your connection and try again.",
};
const PLAIN = "Something went wrong on our side. Please try again.";

/** Codes about our own setup. Their wording means nothing to a shopper. */
const INTERNAL = new Set(["invalid_store_key", "origin_not_allowed", "forbidden", "bad_gateway", "invalid_request", "invalid_action", "unknown_error"]);

export function friendly(code: string, fromApi?: unknown): string {
  if (INTERNAL.has(code)) return PLAIN;
  // These two are clearer in our words than in the server's.
  if (code === "rate_limited" || code === "network") return MESSAGES[code];
  const text = typeof fromApi === "string" ? fromApi.trim() : "";
  return text && text.length < 240 && !/[{}<>]/.test(text) ? text : (MESSAGES[code] ?? PLAIN);
}
