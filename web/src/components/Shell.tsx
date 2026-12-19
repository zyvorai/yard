// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { clearToken, getToken } from "../lib/api";
import CommandPalette from "./CommandPalette";
import { YardMark } from "./art";
import { Icon, type IconName } from "./icons";

const NAV_ICON: Record<string, IconName> = {
  "/": "overview",
  "/assets": "asset",
  "/sites": "site",
  "/locations": "location",
  "/map": "map",
  "/telemetry": "telemetry",
  "/dashboards": "dashboard",
  "/work": "work",
  "/field": "field",
  "/incidents": "incident",
  "/automations": "automation",
  "/playbooks": "playbook",
  "/cost": "cost",
  "/integrations": "integration",
  "/admin": "admin",
  "/diagnostics": "diagnostic",
  "/settings": "settings",
  "/onboarding": "onboarding",
};

const items: [string, string][] = [
  ["/", "Overview"],
  ["/assets", "Assets"],
  ["/sites", "Sites"],
  ["/locations", "Locations"],
  ["/map", "Map"],
  ["/telemetry", "Telemetry"],
  ["/dashboards", "Dashboards"],
  ["/work", "Work orders"],
  ["/field", "Field"],
  ["/incidents", "Incidents"],
  ["/automations", "Automations"],
  ["/playbooks", "Playbooks"],
  ["/cost", "Cost"],
  ["/integrations", "Integrations"],
  ["/admin", "Administration"],
  ["/diagnostics", "Diagnostics"],
  ["/settings", "Settings"],
  ["/onboarding", "Get started"],
];

const mobileItems: [string, string, IconName][] = [
  ["/", "Home", "home"],
  ["/field", "Field", "field"],
  ["/assets", "Assets", "asset"],
  ["/work", "Work", "work"],
  ["/settings", "More", "settings"],
];

export default function Shell({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const mapMode = loc.pathname === "/map";

  function signOut() {
    const tok = getToken();
    if (tok) {
      void fetch("/api/v1/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${tok}` } });
    }
    clearToken();
    window.location.href = "/login";
  }

  return (
    <div className="app">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <YardMark size={32} />
            <div>
              <div className="name">Yard</div>
              <div className="sub">zyvor.dev</div>
            </div>
          </div>
        </div>
        <nav className="nav">
          {items.slice(0, 9).map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
              <Icon name={NAV_ICON[to]} size={19} className="nav-ico" />
              {label}
            </NavLink>
          ))}
          <div className="sec">Platform</div>
          {items.slice(9).map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>
              <Icon name={NAV_ICON[to]} size={19} className="nav-ico" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="foot">
          <div>Northwind Operations</div>
          <p className="lede" style={{ marginTop: 6, fontSize: 11 }}>⌘K command palette</p>
        </div>
      </aside>
      <main id="main-content" tabIndex={-1} className={mapMode ? "main main--map" : "main"}>{children}</main>
      <button
        type="button"
        className="global-signout"
        aria-label="Sign out"
        title="Sign out"
        onClick={signOut}
      >
        <Icon name="signout" size={18} />
      </button>
      <nav className="mobile-nav" aria-label="Primary">
        {mobileItems.map(([to, label, icon]) => (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
            <Icon name={icon} size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <CommandPalette />
    </div>
  );
}

export function Health({ value }: { value: string }) {
  const cls = value === "healthy" ? "ok" : value === "degraded" || value === "warning" ? "warn" : value === "critical" ? "bad" : "stale";
  return <span className={`pill ${cls}`}>{value}</span>;
}

export function fmt(ts?: string) {
  if (!ts) return "—";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return ts;
  return d.toLocaleString();
}
