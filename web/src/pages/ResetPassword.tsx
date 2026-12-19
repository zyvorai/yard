// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { FormEvent, useState } from "react";
import { YardMark } from "../components/art";
import { api } from "../lib/api";

export default function ResetPassword() {
  const token = new URLSearchParams(window.location.search).get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    if (password.length < 8) { setErr("Password must be at least 8 characters."); return; }
    if (password !== confirm) { setErr("Passwords don't match."); return; }
    try {
      await api("/api/v1/auth/reset", { method: "POST", body: JSON.stringify({ token, password }) });
      setDone(true);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "That reset link is invalid or has expired.");
    }
  }

  if (done) {
    return (
      <div className="auth">
        <div className="auth-card">
          <h1>Yard</h1>
          <p className="lede">Password updated. <a href="/login">Sign in</a> with your new password.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <YardMark size={44} />
        <p className="kicker" style={{ marginTop: 16 }}>zyvor.dev</p>
        <h1>Yard</h1>
        <p className="lede">Choose a new password.</p>
        <div className="field">
          <label htmlFor="password">New password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </div>
        {err && <p style={{ color: "var(--bad)" }}>{err}</p>}
        <button className="btn accent" type="submit" style={{ width: "100%", marginTop: 8 }}>
          Reset password
        </button>
      </form>
    </div>
  );
}
