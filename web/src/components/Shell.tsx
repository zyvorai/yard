// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { api, clearToken, getToken } from "../lib/api";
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

/** The dock: pages grouped by purpose, with a rail running under each group. */
const DOCK: { label: string; items: [string, string][] }[] = [
  { label: "Operate", items: [["/", "Overview"], ["/assets", "Assets"], ["/sites", "Sites"], ["/locations", "Locations"], ["/map", "Map"]] },
  { label: "Observe", items: [["/telemetry", "Telemetry"], ["/dashboards", "Dashboards"], ["/incidents", "Incidents"]] },
  { label: "Act", items: [["/work", "Work orders"], ["/field", "Field"], ["/automations", "Automations"], ["/playbooks", "Playbooks"]] },
  { label: "Manage", items: [["/cost", "Cost"], ["/integrations", "Integrations"], ["/admin", "Administration"], ["/diagnostics", "Diagnostics"]] },
  { label: "You", items: [["/settings", "Settings"], ["/onboarding", "Get started"]] },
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

  const [openIncidents, setOpenIncidents] = useState(0);
  useEffect(() => {
    let live = true;
    api<{ open_incidents?: number }>("/api/v1/overview")
      .then((d) => { if (live) setOpenIncidents(d.open_incidents || 0); })
      .catch(() => {});
    return () => { live = false; };
  }, [loc.pathname]);

  function openPalette() {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
  }

  return (
    <div className="app">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="appbar">
        <NavLink to="/" className="appbar-brand" aria-label="Yard home">
          <YardMark size={30} />
          <span>Yard</span>
        </NavLink>
        <button type="button" className="appbar-search" onClick={openPalette} aria-label="Search or jump to a page">
          <Icon name="search" size={15} />
          <span>Search or jump to…</span>
          <kbd>⌘K</kbd>
        </button>
      </header>
      <nav className="dock" aria-label="Primary">
        {DOCK.map((g) => (
          <div className="dock-group" key={g.label} role="group" aria-label={g.label}>
            {g.items.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                aria-label={label}
                className={({ isActive }) => `dock-item${isActive ? " active" : ""}`}
              >
                <Icon name={NAV_ICON[to]} size={22} weight={1.55} />
                {to === "/incidents" && openIncidents > 0 && (
                  <i className="dock-badge" aria-label={`${openIncidents} open`}>{openIncidents > 99 ? "99+" : openIncidents}</i>
                )}
                <span className="dock-tip">{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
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
