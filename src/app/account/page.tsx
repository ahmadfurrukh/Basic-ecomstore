"use client";

import type { OrderHistory } from "@commerce/sdk";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { StatusPill } from "@/components/order-details";
import { local, loadSession, type Address, type Session } from "@/lib/account";
import { rupees, shortDate } from "@/lib/format";

import { AuthForms } from "./auth-forms";

type Tab = "orders" | "addresses" | "profile";

/** Only ever send people back to a page on this site. */
function safeNext(next: string | null): string | null {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

function Orders() {
  const [page, setPage] = useState<OrderHistory | null>(null);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    local<OrderHistory>(`/api/customer/orders?offset=${offset}`).then(({ data }) => setPage(data));
  }, [offset]);
  if (!page) return <div className="skeleton" style={{ height: 160 }} />;
  if (page.total === 0) {
    return (
      <div className="empty" style={{ padding: 32 }}>
        <p className="muted">You haven&apos;t placed any orders yet.</p>
        <Link href="/products" className="btn btn-dark">
          Start shopping
        </Link>
      </div>
    );
  }
  return (
    <div>
      {page.items.map((order) => (
        <Link key={order.number} href={`/account/orders/${encodeURIComponent(order.number)}`} className="order-row">
          <div>
            <strong>{order.number}</strong>
            <div className="small muted">{shortDate(order.placed_at)}</div>
          </div>
          <strong>{rupees(order.total_paisa)}</strong>
          <div className="row" style={{ gap: 6 }}>
            <StatusPill status={order.fulfillment_status} />
            <StatusPill status={order.payment_status} />
          </div>
          <span className="small link">View</span>
        </Link>
      ))}
      {page.total > page.limit && (
        <div className="pager" style={{ marginTop: 24 }}>
          <button type="button" className="btn btn-outline" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - page.limit))}>
            Newer
          </button>
          <button
            type="button"
            className="btn btn-outline"
            disabled={offset + page.limit >= page.total}
            onClick={() => setOffset(offset + page.limit)}
          >
            Older
          </button>
        </div>
      )}
    </div>
  );
}

const EMPTY_ADDRESS = { name: "", phone: "", address: "", city: "" };

function Addresses() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await local<Address[]>("/api/customer/addresses");
    setAddresses(data ?? []);
  }, []);

  useEffect(() => {
    // Loading the saved addresses when the tab opens is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function edit(address: Address | null) {
    setError("");
    setEditing(address?.id ?? "new");
    setForm(address ? { name: address.name, phone: address.phone, address: address.address, city: address.city } : EMPTY_ADDRESS);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form.address.trim() || !form.city.trim()) return setError("Enter the address and city.");
    setBusy(true);
    const { problem } = await local<Address>(
      editing === "new" ? "/api/customer/addresses" : `/api/customer/addresses/${editing}`,
      { method: editing === "new" ? "POST" : "PUT", body: form },
    );
    setBusy(false);
    if (problem) return setError(problem.message);
    setEditing(null);
    await load();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this address?")) return;
    await local(`/api/customer/addresses/${id}`, { method: "DELETE" });
    await load();
  }

  if (!addresses) return <div className="skeleton" style={{ height: 120 }} />;
  return (
    <div className="stack">
      {addresses.length === 0 && editing === null && <p className="muted">No saved addresses yet.</p>}
      {addresses.map((address) =>
        editing === address.id ? null : (
          <div key={address.id} className="address-card">
            <div className="small">
              {address.name && <strong style={{ display: "block" }}>{address.name}</strong>}
              <span className="pre">{address.address}</span>
              <div>{address.city}</div>
              {address.phone && <div className="muted">{address.phone}</div>}
            </div>
            <div className="stack" style={{ gap: 6, alignItems: "flex-end" }}>
              <button type="button" className="link small" onClick={() => edit(address)}>
                Edit
              </button>
              <button type="button" className="link small" style={{ color: "var(--danger)" }} onClick={() => remove(address.id)}>
                Delete
              </button>
            </div>
          </div>
        ),
      )}
      {editing !== null ? (
        <form className="panel stack" onSubmit={save} noValidate>
          <div className="panel-title" style={{ marginBottom: 0 }}>
            {editing === "new" ? "New address" : "Edit address"}
          </div>
          <div className="form-grid two">
            <label className="field">
              <span>Label (optional)</span>
              <input className="input" placeholder="Home, Office…" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="field">
              <span>Phone (optional)</span>
              <input className="input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="field span-2">
              <span>Address</span>
              <textarea className="textarea" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </label>
            <label className="field">
              <span>City</span>
              <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </label>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="row">
            <button className="btn btn-dark" type="submit" disabled={busy}>
              Save address
            </button>
            <button className="btn btn-outline" type="button" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className="btn btn-outline" style={{ alignSelf: "flex-start" }} onClick={() => edit(null)}>
          Add an address
        </button>
      )}
    </div>
  );
}

function Profile({ session, onChange }: { session: Session; onChange: (session: Session) => void }) {
  const [name, setName] = useState(session.profile?.name ?? "");
  const [message, setMessage] = useState("");
  async function save(event: React.FormEvent) {
    event.preventDefault();
    const { data, problem } = await local<NonNullable<Session["profile"]>>("/api/customer", {
      method: "POST",
      body: { action: "update_profile", name: name.trim() },
    });
    if (data) {
      onChange({ ...session, profile: data });
      setMessage("Saved.");
    } else setMessage(problem?.message ?? "Couldn't save.");
  }
  return (
    <form className="stack" style={{ maxWidth: 440 }} onSubmit={save}>
      <label className="field">
        <span>Name</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      <label className="field">
        <span>Email</span>
        <input className="input" value={session.profile?.email ?? ""} disabled />
      </label>
      {session.profile?.phone && (
        <label className="field">
          <span>Phone</span>
          <input className="input" value={session.profile.phone} disabled />
          <span className="field-hint">Your phone comes from your orders. Contact us to change it.</span>
        </label>
      )}
      <div className="row">
        <button className="btn btn-dark" type="submit">
          Save
        </button>
        {message && <span className="small muted">{message}</span>}
      </div>
    </form>
  );
}

function AccountArea() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [session, setSession] = useState<Session | null>(null);
  const [tab, setTab] = useState<Tab>("orders");

  useEffect(() => {
    loadSession().then(({ data }) => setSession(data ?? { signed_in: false }));
  }, []);

  async function signOut() {
    await local("/api/customer", { method: "POST", body: { action: "logout" } });
    setSession({ signed_in: false });
    router.refresh();
  }

  if (!session) return <div className="skeleton" style={{ height: 320, maxWidth: 440, margin: "0 auto" }} />;

  if (!session.signed_in) {
    return (
      <AuthForms
        onSignedIn={(signedIn) => {
          if (next) router.push(next);
          else setSession(signedIn);
        }}
      />
    );
  }

  const greeting = session.profile?.name || session.profile?.email || "there";
  return (
    <>
      <div className="spread page-head">
        <div>
          <h1>Hi, {greeting.split(" ")[0]}</h1>
          <p className="muted">{session.profile?.email}</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={signOut}>
          Sign out
        </button>
      </div>
      <div className="tabs" role="tablist" style={{ maxWidth: 480 }}>
        {(["orders", "addresses", "profile"] as Tab[]).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t === "orders" ? "Orders" : t === "addresses" ? "Addresses" : "Profile"}
          </button>
        ))}
      </div>
      <section className="panel">
        {tab === "orders" && <Orders />}
        {tab === "addresses" && <Addresses />}
        {tab === "profile" && <Profile session={session} onChange={setSession} />}
      </section>
    </>
  );
}

export default function AccountPage() {
  return (
    <main className="page container">
      <Suspense>
        <AccountArea />
      </Suspense>
    </main>
  );
}
