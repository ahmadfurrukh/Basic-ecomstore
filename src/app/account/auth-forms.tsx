"use client";

import { forgotCustomerPassword } from "@commerce/sdk";
import { useState } from "react";

import { useCart } from "@/components/cart-provider";
import { PasswordInput } from "@/components/password-input";
import { local, type Session } from "@/lib/account";
import { cartToken, problem } from "@/lib/browser";

type Tab = "login" | "register" | "forgot";

export function AuthForms({ onSignedIn }: { onSignedIn: (session: Session) => void }) {
  const { refresh } = useCart();
  const [tab, setTab] = useState<Tab>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function switchTo(next: Tab) {
    setTab(next);
    setError("");
    setNotice("");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!email.trim()) return setError("Enter your email address.");

    if (tab === "forgot") {
      setBusy(true);
      const { error: failed } = await forgotCustomerPassword({ body: { email: email.trim() } });
      setBusy(false);
      // The same answer whether or not the email has an account, so nobody can test which emails do.
      if (failed && problem(failed).code === "rate_limited") setError(problem(failed).message);
      else setNotice("If that email has an account, we've sent it a link to set a new password. Check your inbox.");
      return;
    }

    if (password.length < (tab === "register" ? 10 : 1)) {
      return setError(tab === "register" ? "Use at least 10 characters for your password." : "Enter your password.");
    }
    setBusy(true);
    const { data, problem: failed } = await local<Session>("/api/customer", {
      method: "POST",
      body: { action: tab, email: email.trim(), password, name: name.trim(), cart_token: cartToken() },
    });
    setBusy(false);
    if (!data) return setError(failed?.message ?? "Something went wrong.");
    if (data.needs_email_confirmation) {
      setNotice("Almost there! We've emailed you a link to finish setting up your account.");
      setPassword("");
      return;
    }
    if (data.signed_in) {
      await refresh(); // the guest cart now belongs to the account
      onSignedIn(data);
    }
  }

  return (
    <div className="auth-card">
      {tab !== "forgot" && (
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "login"} onClick={() => switchTo("login")}>
            Sign in
          </button>
          <button type="button" role="tab" aria-selected={tab === "register"} onClick={() => switchTo("register")}>
            Create account
          </button>
        </div>
      )}
      <form className="panel stack" onSubmit={submit} noValidate>
        <div>
          <h1 style={{ fontSize: "1.6rem" }}>
            {tab === "login" ? "Welcome back" : tab === "register" ? "Create your account" : "Reset your password"}
          </h1>
          <p className="muted small" style={{ marginTop: 6 }}>
            {tab === "login"
              ? "Sign in to see your orders and check out faster."
              : tab === "register"
                ? "Keep your order history and saved addresses in one place."
                : "Enter your email and we'll send you a link to set a new password."}
          </p>
        </div>
        {tab === "register" && (
          <label className="field">
            <span>Name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        {tab !== "forgot" && (
          <div className="field">
            <div className="spread">
              <label className="field-label" htmlFor="password">
                Password
              </label>
              {tab === "login" && (
                <button type="button" className="link small" onClick={() => switchTo("forgot")}>
                  Forgot password?
                </button>
              )}
            </div>
            <PasswordInput
              id="password"
              value={password}
              onChange={setPassword}
              autoComplete={tab === "login" ? "current-password" : "new-password"}
            />
            {tab === "register" && <span className="field-hint">At least 10 characters.</span>}
          </div>
        )}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="alert alert-ok" role="status">
            {notice}
          </div>
        )}
        <button className="btn btn-dark btn-block btn-lg" type="submit" disabled={busy}>
          {busy ? <span className="spinner" /> : tab === "login" ? "Sign in" : tab === "register" ? "Create account" : "Send reset link"}
        </button>
        {tab === "forgot" && (
          <button type="button" className="link small" style={{ alignSelf: "center" }} onClick={() => switchTo("login")}>
            Back to sign in
          </button>
        )}
      </form>
      <p className="small muted" style={{ textAlign: "center", marginTop: 16 }}>
        Ordered as a guest? You can still <a className="link" href="/track">track your order</a>.
      </p>
    </div>
  );
}
