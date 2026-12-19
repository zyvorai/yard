// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { FormEvent, useEffect, useState } from "react";
import { api, setToken } from "../lib/api";
import { HeroNetwork, YardMark } from "../components/art";
import { useTheme } from "../lib/theme";

type Mode = "signin" | "forgot";

export default function Login({ onIn }: { onIn: () => void }) {
  const { theme, toggle } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [demo, setDemo] = useState(false);
  const [otp, setOtp] = useState("");
  const [needOtp, setNeedOtp] = useState(false);
  const [err, setErr] = useState("");
  const [mode, setMode] = useState<Mode>("signin");
  const [resetSent, setResetSent] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/v1/meta")
      .then((r) => r.json())
      .then((m: { mode?: string }) => {
        if (m.mode === "demo") {
          setDemo(true);
          setEmail("admin@yard.local");
          setPassword("yard-admin");
        }
      })
      .catch(() => {});
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const res = await api<{ token: string }>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, otp }),
      });
      setToken(res.token);
      onIn();
    } catch (ex) {
      const text = ex instanceof Error ? ex.message : "";
      if (text.includes("otp")) {
        setNeedOtp(true);
        setErr("Enter the authenticator code.");
      } else {
        setErr("Those credentials were not accepted.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function requestReset(e: FormEvent) {
    e.preventDefault();
    await api("/api/v1/auth/request-reset", { method: "POST", body: JSON.stringify({ email }) });
    setResetSent(true);
  }

  const back = (e: React.MouseEvent) => {
    e.preventDefault();
    setMode("signin");
    setResetSent(false);
    setErr("");
  };

  return (
    <div className="login">
      <section className="login-hero" aria-label="About Yard">
        <div className="login-brand">
          <YardMark size={36} />
          Yard
        </div>
        <div className="login-art"><HeroNetwork /></div>
        <div className="login-copy">
          <h1>Every asset.<br />Every site.</h1>
          <p>One registry for devices, vehicles, machines and the people who keep them running. Stale is never healthy.</p>
        </div>
        <ul className="login-points">
          <li style={{ ["--tone" as string]: "var(--ok)" }}><i />Live asset health</li>
          <li style={{ ["--tone" as string]: "var(--accent)" }}><i />Incidents with runbooks</li>
          <li style={{ ["--tone" as string]: "var(--warn)" }}><i />Work orders, even offline</li>
        </ul>
      </section>

      <section className="login-panel">
        <button type="button" className="icon-btn login-theme" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title="Toggle theme">
          {theme === "dark" ? "☀︎" : "☾"}
        </button>

        {mode === "signin" ? (
          <form className="login-form" onSubmit={submit}>
            <YardMark size={48} />
            <h2>Sign in</h2>
            <p className="lede">Welcome back. Open your asset and operations workspace.</p>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoFocus />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            {needOtp && (
              <div className="field">
                <label htmlFor="otp">Authenticator code</label>
                <input id="otp" value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" autoFocus />
              </div>
            )}
            {err && <p className="login-error" role="alert">{err}</p>}
            <button className="btn accent" type="submit" disabled={busy}>{busy ? "Signing in…" : "Continue"}</button>
            {demo && (
              <p className="login-demo">
                Demo workspace. Sign in with <code>admin@yard.local</code> and <code>yard-admin</code>; they are filled in for you.
              </p>
            )}
            <p className="login-links">
              <a href="#" onClick={(e) => { e.preventDefault(); setMode("forgot"); setErr(""); }}>Forgot password?</a>
              <a href="https://zyvorai.github.io/yard/" target="_blank" rel="noreferrer">Documentation</a>
            </p>
          </form>
        ) : (
          <form className="login-form" onSubmit={requestReset}>
            <YardMark size={48} />
            <h2>Reset password</h2>
            {resetSent ? (
              <p className="lede">
                {demo
                  ? "If that email has an account, an administrator can find the reset link in the server log. Ask them for it."
                  : "If that email has an account, a reset link has been sent."}
              </p>
            ) : (
              <>
                <p className="lede">
                  {demo
                    ? "Enter your email and ask your administrator to check the server log for the reset link."
                    : "Enter your email. If an account exists, we will send a reset link."}
                </p>
                <div className="field">
                  <label htmlFor="reset-email">Email</label>
                  <input id="reset-email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoFocus />
                </div>
                <button className="btn accent" type="submit">Send reset link</button>
              </>
            )}
            <p className="login-links"><a href="#" onClick={back}>Back to sign in</a></p>
          </form>
        )}
        <p className="login-foot">A Zyvor product · zyvor.dev</p>
      </section>
    </div>
  );
}
