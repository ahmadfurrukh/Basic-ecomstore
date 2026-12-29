"use client";

import { trackOrder, type TrackedOrder } from "@commerce/sdk";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { OrderDetails } from "@/components/order-details";
import { problem } from "@/lib/browser";

function Tracker() {
  const params = useSearchParams();
  const token = params.get("token");
  const [number, setNumber] = useState(params.get("number") ?? "");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [message, setMessage] = useState("");

  // The emailed link carries a token: no typing needed.
  useEffect(() => {
    if (!token) return;
    trackOrder({ query: { token } }).then(({ data, error }) => {
      setOrder(data ?? null);
      setLoading(false);
      if (!data) setMessage(problem(error).code === "not_found" ? "This tracking link isn't valid any more." : problem(error).message);
    });
  }, [token]);

  async function find(event: React.FormEvent) {
    event.preventDefault();
    if (!number.trim() || !phone.trim()) {
      setMessage("Enter your order number and the mobile number you ordered with.");
      return;
    }
    setLoading(true);
    setMessage("");
    const { data, error } = await trackOrder({ query: { number: number.trim().toUpperCase(), phone: phone.trim() } });
    setLoading(false);
    setOrder(data ?? null);
    if (!data) {
      const p = problem(error);
      setMessage(
        p.code === "rate_limited"
          ? "Too many tries for this order. Please use the link in your order email, or try again later."
          : "We couldn't find an order with that number and phone. Check both and try again.",
      );
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Track your order</h1>
        {!order && <p className="muted">Use the link from your order email, or enter your order number and phone below.</p>}
      </div>
      {!token && !order && (
        <form className="panel stack" style={{ maxWidth: 520 }} onSubmit={find}>
          <label className="field">
            <span>Order number</span>
            <input className="input" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. HAYA-1045" />
          </label>
          <label className="field">
            <span>Mobile number used for the order</span>
            <input
              className="input"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300 1234567"
            />
          </label>
          <button className="btn btn-dark" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : "Find my order"}
          </button>
        </form>
      )}
      {loading && token && <div className="skeleton" style={{ height: 200 }} />}
      {message && (
        <div className="alert alert-error" role="alert" style={{ maxWidth: 520, marginTop: 16 }}>
          {message}
        </div>
      )}
      {order && (
        <>
          <OrderDetails order={order} />
          {!token && (
            <button type="button" className="link" style={{ marginTop: 24 }} onClick={() => setOrder(null)}>
              Track another order
            </button>
          )}
        </>
      )}
    </>
  );
}

export default function TrackPage() {
  return (
    <main className="page container">
      <Suspense>
        <Tracker />
      </Suspense>
    </main>
  );
}
