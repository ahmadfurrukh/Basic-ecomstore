"use client";

import { getPublicStore, type OrderConfirmation, type PublicStore } from "@commerce/sdk";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart-provider";
import { DiscountCode, Totals } from "@/components/order-summary";
import { ProductImage } from "@/components/product-card";
import { LAST_ORDER_KEY, local, loadSession, type Address, type Session } from "@/lib/account";
import { cartToken } from "@/lib/browser";
import { label, rupees } from "@/lib/format";

type Method = "cod" | "manual_transfer";
type Form = { name: string; phone: string; email: string; address: string; city: string; note: string };
type FieldErrors = Partial<Record<keyof Form | "payment_method", string>>;

const METHOD_HELP: Record<Method, string> = {
  cod: "Pay in cash when your order arrives.",
  manual_transfer: "Send the total to our account. We send your order once the payment is confirmed.",
};

function validate(form: Form): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.name.trim()) errors.name = "Enter your name.";
  if (form.phone.replace(/\D/g, "").length < 10) errors.phone = "Enter a mobile number, like 0300 1234567.";
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Check the email address.";
  if (!form.address.trim()) errors.address = "Enter your delivery address.";
  if (!form.city.trim()) errors.city = "Enter your city.";
  return errors;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, ready, images, update, refresh, reset } = useCart();
  const [store, setStore] = useState<PublicStore | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<Form>({ name: "", phone: "", email: "", address: "", city: "", note: "" });
  const [method, setMethod] = useState<Method>("cod");
  const [website, setWebsite] = useState(""); // the bot trap
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<{ message: string; items?: string[] } | null>(null);
  const [placing, setPlacing] = useState(false);
  // One key per attempt to buy, reused if the same attempt is retried, so a double click can't order twice.
  const attempt = useRef<string>("");
  const quoted = useRef("");

  /** The dashboard decides how people can pay, so this is asked fresh and never remembered. */
  async function loadMethods() {
    const { data } = await getPublicStore();
    if (!data) return;
    setStore(data);
    setMethod((current) => (data.payment_methods.includes(current) ? current : (data.payment_methods[0] ?? current)));
  }

  useEffect(() => {
    void loadMethods();
    loadSession().then(async ({ data }) => {
      setSession(data);
      if (!data?.signed_in) return;
      setForm((current) => ({
        ...current,
        name: current.name || data.profile?.name || "",
        email: current.email || data.profile?.email || "",
        phone: current.phone || data.profile?.phone || "",
      }));
      const saved = await local<Address[]>("/api/customer/addresses");
      if (saved.data?.length) {
        setAddresses(saved.data);
        const first = saved.data[0];
        setForm((current) =>
          current.address
            ? current
            : { ...current, address: first.address, city: first.city, phone: current.phone || first.phone },
        );
      }
    });
  }, []);

  // Pick up details the cart already has (from an earlier visit).
  useEffect(() => {
    if (!cart) return;
    setForm((current) => ({ ...current, city: current.city || cart.city || "", phone: current.phone || cart.phone || "" }));
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  /** Re-quote delivery, the COD fee and per-phone code limits whenever the inputs that affect them change. */
  async function requote(next: { city?: string; phone?: string; payment_method?: Method }) {
    const details = {
      city: (next.city ?? form.city).trim() || null,
      phone: (next.phone ?? form.phone).trim() || null,
      payment_method: next.payment_method ?? method,
    };
    const key = JSON.stringify(details);
    if (key === quoted.current) return;
    quoted.current = key;
    await update(details);
  }

  // Re-quote shortly after city, phone or payment method change, however they changed (typing, a saved
  // address, the account's details), so the totals on screen are always the ones the order will have.
  const hasLines = Boolean(cart && cart.lines.length > 0);
  useEffect(() => {
    if (!ready || !hasLines) return;
    const timer = setTimeout(() => void requote({}), 400);
    return () => clearTimeout(timer);
    // requote reads the current form; these are the inputs that change the quote.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, hasLines, form.city, form.phone, method]);

  const set = (field: keyof Form) => (event: { target: { value: string } }) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  function pickAddress(address: Address) {
    setForm((current) => ({ ...current, address: address.address, city: address.city, phone: address.phone || current.phone }));
  }

  async function placeOrder(event: React.FormEvent) {
    event.preventDefault();
    setFailure(null);
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    const token = cartToken();
    if (!token || !cart) return;
    if (!attempt.current) attempt.current = crypto.randomUUID();
    setPlacing(true);
    // Make sure the order is quoted with exactly what's being submitted.
    await requote({});
    const { data, problem, status } = await local<OrderConfirmation>("/api/checkout", {
      method: "POST",
      body: {
        cart_token: token,
        idempotency_key: attempt.current,
        order: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim() || null,
          address: form.address.trim(),
          city: form.city.trim(),
          note: form.note.trim(),
          payment_method: method,
          website,
        },
      },
    });
    if (data) {
      try {
        window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ ...data, email: form.email.trim() }));
      } catch {
        // The confirmation page then falls back to the tracking link.
      }
      reset();
      router.replace(`/checkout/success?order=${encodeURIComponent(data.number)}`);
      return;
    }
    setPlacing(false);
    if (!problem) return;
    // The API refused, so no order was made: the next try is a new attempt. After a lost connection or a server fault the
    // order may exist, so the key is kept and trying again can't order twice.
    if (status >= 400 && status < 500) attempt.current = "";

    if (problem.code === "out_of_stock") {
      const names = cart.lines
        .filter((line) => problem.fields[line.variant_id])
        .map((line) => `${line.product_name}${line.option_values.length ? ` (${line.option_values.join(" / ")})` : ""}: ${problem.fields[line.variant_id]}`);
      setFailure({ message: "Some items don't have enough stock. Update your bag and try again.", items: names });
      await refresh();
    } else if (problem.code === "cart_changed" || problem.code === "code_refused") {
      setFailure({ message: problem.message });
      await refresh();
    } else if (problem.code === "not_found") {
      setFailure({ message: "Your bag expired. Please add your items again." });
      reset();
    } else {
      const fieldErrors: FieldErrors = {};
      for (const [field, message] of Object.entries(problem.fields)) {
        const key = field.split(".").pop() as keyof FieldErrors;
        if (key in form || key === "payment_method") fieldErrors[key] = message;
      }
      if (problem.code === "invalid_phone") fieldErrors.phone = problem.message;
      if (problem.code === "quantity_limit") await refresh();
      if (problem.code === "payment_method_unavailable") {
        fieldErrors.payment_method = problem.message;
        await loadMethods();
      }
      setErrors(fieldErrors);
      setFailure({ message: problem.message });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!ready) {
    return (
      <main className="page">
        <div className="skeleton" style={{ height: 32, width: 220, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 300 }} />
      </main>
    );
  }

  if (!cart || cart.lines.length === 0) {
    return (
      <main className="page">
        <div className="empty">
          <h1>Your bag is empty</h1>
          {failure && <div className="alert alert-error">{failure.message}</div>}
          <Link href="/products" className="btn">
            See everything
          </Link>
        </div>
      </main>
    );
  }

  const methods = (store?.payment_methods ?? ["cod"]) as Method[];
  const short = cart.lines.some((line) => !line.enough_stock);
  const field = (name: keyof Form) => ({
    className: "input",
    value: form[name],
    onChange: set(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const error = (name: keyof Form) =>
    errors[name] ? (
      <span id={`${name}-error`} className="field-error">
        {errors[name]}
      </span>
    ) : null;

  return (
    <main className="page">
      <div className="page-head">
        <h1>Checkout</h1>
        {session && !session.signed_in && (
          <p className="muted small">
            Have an account?{" "}
            <Link href="/account?next=/checkout" className="link">
              Sign in
            </Link>{" "}
            to save this order to it. Or just continue as a guest.
          </p>
        )}
      </div>

      {failure && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 24, flexDirection: "column" }}>
          <strong>{failure.message}</strong>
          {failure.items && failure.items.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {failure.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form className="layout-2" onSubmit={placeOrder} noValidate>
        <div className="stack" style={{ gap: 24 }}>
          <section className="panel">
            <div className="panel-title">Contact</div>
            <div className="form-grid two">
              <label className="field">
                <span>Full name</span>
                <input {...field("name")} autoComplete="name" required />
                {error("name")}
              </label>
              <label className="field">
                <span>Mobile number</span>
                <input
                  {...field("phone")}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="0300 1234567"
                  required
                />
                {error("phone")}
              </label>
              <label className="field span-2">
                <span>Email (optional)</span>
                <input {...field("email")} type="email" autoComplete="email" placeholder="For your order confirmation" />
                {error("email")}
              </label>
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">Delivery</div>
            {addresses.length > 0 && (
              <div className="chips" style={{ marginBottom: 16 }}>
                {addresses.map((address) => (
                  <button
                    key={address.id}
                    type="button"
                    className={`chip${form.address === address.address && form.city === address.city ? " active" : ""}`}
                    onClick={() => pickAddress(address)}
                  >
                    {address.name || address.city}: {address.address.slice(0, 28)}
                    {address.address.length > 28 ? "…" : ""}
                  </button>
                ))}
              </div>
            )}
            <div className="form-grid two">
              <label className="field span-2">
                <span>Address</span>
                <textarea
                  {...field("address")}
                  className="textarea"
                  autoComplete="street-address"
                  placeholder="House, street, area"
                  rows={2}
                  required
                />
                {error("address")}
              </label>
              <label className="field">
                <span>City</span>
                <input {...field("city")} autoComplete="address-level2" placeholder="Lahore" required />
                {error("city")}
              </label>
              <label className="field">
                <span>Order note (optional)</span>
                <input {...field("note")} placeholder="Landmark, delivery time…" />
              </label>
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">Payment</div>
            <div className="stack" style={{ gap: 10 }} role="radiogroup" aria-label="Payment method">
              {methods.map((m) => (
                <label key={m} className="choice">
                  <input
                    type="radio"
                    name="payment_method"
                    value={m}
                    checked={method === m}
                    onChange={() => setMethod(m)}
                  />
                  <span>
                    <strong>{label(m)}</strong>
                    <span className="small muted" style={{ display: "block" }}>
                      {METHOD_HELP[m]}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {method === "manual_transfer" && store?.manual_transfer_instructions && (
              <div className="how-to-pay" style={{ marginTop: 12 }}>
                <strong>How to pay</strong>
                <p className="pre">{store.manual_transfer_instructions}</p>
                <p className="small muted">You get an order number next. Use it as the payment reference.</p>
              </div>
            )}
            {errors.payment_method && <span className="field-error">{errors.payment_method}</span>}
          </section>

          {/* Bots fill this in; people never see it. */}
          <div className="trap" aria-hidden="true">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
            </label>
          </div>
        </div>

        <aside className="panel stack">
          <div className="panel-title" style={{ marginBottom: 0 }}>
            Order summary
          </div>
          <div>
            {cart.lines.map((line) => (
              <div key={line.variant_id} className="mini">
                <div className="cart-line-media">
                  <ProductImage slug={line.product_slug} image={images[line.variant_id] ?? null} alt={line.product_name} sizes="56px" min={200} />
                </div>
                <div>
                  <strong>{line.product_name}</strong>
                  <div className="small muted">{[line.option_values.join(" / "), `Qty ${line.quantity}`].filter(Boolean).join(" · ")}</div>
                  {!line.enough_stock && <div className="field-error">Not enough stock</div>}
                </div>
                <span>{rupees(line.line_total_paisa)}</span>
              </div>
            ))}
          </div>
          <DiscountCode cart={cart} />
          <Totals cart={cart} deliveryKnown={Boolean(cart.city)} />
          {short && (
            <div className="alert alert-warn">
              Some items don&apos;t have enough stock.{" "}
              <Link href="/cart" className="link">
                Update your bag
              </Link>
            </div>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={placing || short}>
            {placing ? <span className="spinner" /> : `Place order · ${rupees(cart.total_paisa)}`}
          </button>
          <p className="small muted" style={{ textAlign: "center" }}>
            You&apos;ll get a tracking link as soon as you order.
          </p>
        </aside>
      </form>
    </main>
  );
}
