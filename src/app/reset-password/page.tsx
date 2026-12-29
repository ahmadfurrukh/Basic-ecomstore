"use client";

import { resetCustomerPassword } from "@commerce/sdk";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { PasswordInput } from "@/components/password-input";
import { problem } from "@/lib/browser";

// The API's emails link here (as <production address>/reset-password?token=…), for both "reset your password"
// and "finish setting up your account".
function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    const { error: failed } = await resetCustomerPassword({ body: { token, password } });
    setBusy(false);
    if (failed) setError(problem(failed).message);
    else setDone(true);
  }

  if (!token) {
    return (
      <div className="panel stack">
        <h1 style={{ fontSize: "1.6rem" }}>This link is incomplete</h1>
        <p className="muted">Open the link from your email again, or ask for a new one.</p>
        <Link href="/account" className="btn btn-dark">
          Go to sign in
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="panel stack">
        <h1 style={{ fontSize: "1.6rem" }}>Your password is set</h1>
        <p className="muted">You can now sign in with your new password.</p>
        <Link href="/account" className="btn btn-dark">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <form className="panel stack" onSubmit={submit} noValidate>
      <div>
        <h1 style={{ fontSize: "1.6rem" }}>Choose a new password</h1>
        <p className="muted small" style={{ marginTop: 6 }}>
          At least 10 characters.
        </p>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="new-password">
          New password
        </label>
        <PasswordInput id="new-password" value={password} onChange={setPassword} autoComplete="new-password" />
      </div>
      <div className="field">
        <label className="field-label" htmlFor="confirm-password">
          Confirm new password
        </label>
        <PasswordInput id="confirm-password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      <button className="btn btn-dark btn-block btn-lg" type="submit" disabled={busy}>
        {busy ? <span className="spinner" /> : "Save password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="page container">
      <div className="auth-card">
        <Suspense>
          <ResetForm />
        </Suspense>
      </div>
    </main>
  );
}
