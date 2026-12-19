// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { FormEvent, useEffect, useState } from "react";
import { Icon } from "../components/icons";
import SubNav from "../components/SubNav";
import { api } from "../lib/api";
import { useTheme } from "../lib/theme";
import { GroupedList, GroupedRow } from "../components/GroupedList";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [admin, setAdmin] = useState(false);
  const [days, setDays] = useState("0");
  const [msg, setMsg] = useState("");
  const [otpSecret, setOtpSecret] = useState("");
  const [otpCode, setOtpCode] = useState("");

  useEffect(() => {
    void (async () => {
      const [me, org] = await Promise.all([
        api<{ role: string }>("/api/v1/auth/me"),
        api<{ retention_days: number }>("/api/v1/org"),
      ]);
      setAdmin(me.role === "admin");
      setDays(String(org.retention_days ?? 0));
    })();
  }, []);

  async function startOtp() {
    const row = await api<{ secret: string }>("/api/v1/auth/totp/setup", { method: "POST", body: "{}" });
    setOtpSecret(row.secret);
    setMsg("Confirm the code from your authenticator.");
  }
  async function confirmOtp(e: FormEvent) {
    e.preventDefault();
    await api("/api/v1/auth/totp/confirm", { method: "POST", body: JSON.stringify({ code: otpCode }) });
    setOtpSecret("");
    setMsg("Authenticator codes are required at sign-in.");
  }
  async function saveRetention(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await api("/api/v1/org", { method: "PATCH", body: JSON.stringify({ retention_days: Number(days) }) });
      setMsg(Number(days) === 0 ? "Observations are kept" : `Observations older than ${days} days are removed`);
    } catch (ex) {
      setMsg(ex instanceof Error ? ex.message : "save failed");
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Settings</h1>
          <p className="lede">Appearance and session preferences for this console.</p>
        </div>
      </div>
      <div className="pl-settings">
      <SubNav
        label="Settings sections"
        items={[
          { id: "set-appearance", label: "Appearance", icon: "appearance" },
          ...(admin ? [{ id: "set-retention", label: "Telemetry retention", icon: "clock" as const }] : []),
          { id: "set-auth", label: "Authenticator", icon: "shield" },
        ]}
      />
      <div className="settings-stack">
        <section id="set-appearance" className="pl-anchor"><GroupedList title="Appearance">
          <GroupedRow
            icon={<Icon name="appearance" size={18} />}
            label="Appearance"
            description="Light or dark surfaces. The map basemap follows this setting."
            trailing={
              <div className="theme-toggle" role="group" aria-label="Theme">
                <button type="button" className={theme === "light" ? "active" : ""} onClick={() => setTheme("light")}>
                  Light
                </button>
                <button type="button" className={theme === "dark" ? "active" : ""} onClick={() => setTheme("dark")}>
                  Dark
                </button>
              </div>
            }
          />
        </GroupedList></section>
        {admin && (
          <form id="set-retention" className="card pl-anchor" onSubmit={saveRetention} style={{ marginTop: 16 }}>
            <h2>Telemetry retention</h2>
            <p className="lede">0 keeps every observation. Any other number deletes readings older than that many days. The leader replica runs the purge about once an hour.</p>
            <label>Days
              <input type="number" min={0} max={3650} value={days} onChange={(e) => setDays(e.target.value)} />
            </label>
            <button className="btn small accent" type="submit" style={{ marginTop: 8 }}>Save</button>
            {msg && <p className="lede">{msg}</p>}
          </form>
        )}
        <form id="set-auth" className="card pl-anchor" onSubmit={confirmOtp} style={{ marginTop: 16 }}>
          <h2>Authenticator</h2>
          <p className="lede">After you confirm a code, sign-in asks for it.</p>
          {!otpSecret && <button className="btn small" type="button" onClick={startOtp}>Set up</button>}
          {otpSecret && (
            <>
              <p className="lede">Secret: {otpSecret}</p>
              <label>Code
                <input value={otpCode} onChange={(e) => setOtpCode(e.target.value)} inputMode="numeric" />
              </label>
              <button className="btn small accent" type="submit" style={{ marginTop: 8 }}>Confirm</button>
            </>
          )}
        </form>
      </div>
      </div>
    </>
  );
}
