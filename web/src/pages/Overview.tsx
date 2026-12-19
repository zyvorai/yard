// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useCallback, useEffect, useState } from "react";
import { api, Overview as Ov } from "../lib/api";
import { fmt } from "../components/Shell";
import { GroupedList, GroupedRow } from "../components/GroupedList";
import { notifyCritical, useCoalesced, useYardStream } from "../lib/stream";
import { Bars, EmptyState, HeroNetwork, Ring, type Tone } from "../components/art";

function EventIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l9 16H3l9-16ZM12 10v4M12 17.5v.01"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ActivityIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12h4l2 7 4-14 2 7h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function severityTone(sev?: string): "ok" | "warn" | "bad" | "info" | "stale" {
  switch (sev) {
    case "critical":
      return "bad";
    case "warning":
    case "degraded":
      return "warn";
    case "info":
      return "info";
    case "ok":
    case "healthy":
      return "ok";
    default:
      return "stale";
  }
}

export default function Overview() {
  const [data, setData] = useState<Ov | null>(null);
  const [err, setErr] = useState("");
  const [live, setLive] = useState(false);
  const [pulse, setPulse] = useState("");
  const [widgets, setWidgets] = useState<string[]>(["health", "incidents", "work", "activity"]);

  const refresh = useCallback(() => {
    api<Ov>("/api/v1/overview").then((d) => {
      setData(d);
      setErr("");
    }).catch((e) => setErr(String(e)));
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    api<{ widgets?: string[] }>("/api/v1/me/prefs").then((p) => {
      if (Array.isArray(p.widgets) && p.widgets.length) setWidgets(p.widgets);
    }).catch(() => {});
  }, []);

  const refreshSoon = useCoalesced(refresh);
  useYardStream((ev) => {
    setLive(true);
    setPulse(ev.kind);
    if (ev.kind === "incident.opened") {
      const d = ev.data as { title?: string; severity?: string };
      if (d?.severity === "critical") {
        notifyCritical("Critical incident", d.title || "New critical incident");
      }
      refresh();
    }
    if (ev.kind === "assets.stale" || ev.kind === "asset.health" || ev.kind === "observation" || ev.kind === "workorder.created" || ev.kind === "automation.notify") {
      refreshSoon();
    }
  });

  if (err) return <p>{err}</p>;
  if (!data) return <p className="lede">Loading workspace…</p>;
  const show = (name: string) => widgets.includes(name) || widgets.includes("health");
  const attention = data.assets_critical + data.assets_degraded + data.assets_stale;
  const headline = data.assets_total === 0
    ? "Add your first asset."
    : attention > 0
      ? `${attention} asset${attention === 1 ? "" : "s"} need${attention === 1 ? "s" : ""} attention.`
      : data.open_incidents > 0
        ? `${data.open_incidents} open incident${data.open_incidents === 1 ? "" : "s"} to review.`
        : "Everything is healthy.";
  const stat = (label: string, value: number, sub: string, tone: Tone, icon: JSX.Element) => (
    <div className="stat-card" style={{ ["--tone" as string]: `var(--${tone === "indigo" ? "sys-indigo" : tone})` }}>
      <div className="stat-top"><span>{label}</span><span className="stat-ico">{icon}</span></div>
      <div className="stat-num">{value}</div>
      <div className="stat-sub">{sub}</div>
    </div>
  );
  const kinds = Object.entries(data.health_by_kind || {}).map(([label, value]) => ({ label, value, tone: "accent" as Tone }));
  return (
    <>
      <div className="topbar">
        <div>
          <h1>Overview</h1>
          <p className="lede">Asset health, active work, incidents, and recent activity.</p>
        </div>
        <div className="row-actions">
          {live && <span className="pill ok">Live{pulse ? ` · ${pulse}` : ""}</span>}
          <button type="button" className="btn ghost small" onClick={refresh}>Refresh</button>
        </div>
      </div>
      <section className="hero-banner">
        <div>
          <span className="kicker">Today</span>
          <h2>{headline}</h2>
          <p>
            {data.assets_total} asset{data.assets_total === 1 ? "" : "s"} across your sites, {data.open_incidents} open incident{data.open_incidents === 1 ? "" : "s"},
            and {data.open_work_orders} work order{data.open_work_orders === 1 ? "" : "s"} in flight. Quiet assets show as stale, never healthy.
          </p>
          <div className="hero-chips">
            <span className="hero-chip" style={{ ["--tone" as string]: "var(--ok)" }}><i />{data.assets_healthy} healthy</span>
            {data.assets_stale > 0 && <span className="hero-chip" style={{ ["--tone" as string]: "var(--stale)" }}><i />{data.assets_stale} stale</span>}
            {data.assets_critical > 0 && <span className="hero-chip" style={{ ["--tone" as string]: "var(--bad)" }}><i />{data.assets_critical} critical</span>}
            <span className="hero-chip" style={{ ["--tone" as string]: "var(--accent)" }}><i />{data.active_connectors} connector{data.active_connectors === 1 ? "" : "s"}</span>
          </div>
        </div>
        <div className="hero-art"><HeroNetwork /></div>
      </section>
      <div className="grid stats">
        {(widgets.includes("health") || widgets.length === 0) && stat("Assets", data.assets_total, `${Object.keys(data.health_by_kind || {}).length} kinds`, "accent",
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9M12 12 4 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>)}
        {widgets.includes("health") && stat("Healthy", data.assets_healthy, `${data.assets_stale} stale · ${data.assets_degraded} degraded`, "ok",
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>)}
        {widgets.includes("incidents") && stat("Open incidents", data.open_incidents, `${data.assets_critical} critical assets`, data.open_incidents > 0 ? "bad" : "stale",
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 3l9 16H3l9-16ZM12 10v4M12 17.5v.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>)}
        {widgets.includes("work") && stat("Work orders", data.open_work_orders, `${data.active_connectors} connectors active`, "indigo",
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 4h8v3H8V4Zm-2 2H5v15h14V6h-1M9 12h6M9 16h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>)}
      </div>
      <div className="grid insights" style={{ marginTop: 14 }}>
        <div className="card">
          <h2>Fleet health</h2>
          <div className="insight">
            <Ring
              segments={[
                { value: data.assets_healthy, tone: "ok", label: "healthy" },
                { value: data.assets_degraded, tone: "warn", label: "degraded" },
                { value: data.assets_critical, tone: "bad", label: "critical" },
                { value: data.assets_stale, tone: "stale", label: "stale" },
              ]}
              center={<><strong>{data.assets_total ? Math.round((data.assets_healthy / data.assets_total) * 100) : 0}%</strong><span>healthy</span></>}
            />
            <ul className="legend">
              <li style={{ ["--tone" as string]: "var(--ok)" }}><i />Healthy<b>{data.assets_healthy}</b></li>
              <li style={{ ["--tone" as string]: "var(--warn)" }}><i />Degraded<b>{data.assets_degraded}</b></li>
              <li style={{ ["--tone" as string]: "var(--bad)" }}><i />Critical<b>{data.assets_critical}</b></li>
              <li style={{ ["--tone" as string]: "var(--stale)" }}><i />Stale<b>{data.assets_stale}</b></li>
            </ul>
          </div>
        </div>
        <div className="card">
          <h2>Assets by kind</h2>
          {kinds.length ? <Bars rows={kinds} /> : <EmptyState kind="assets" title="No assets yet">Add a device or import a CSV to see the fleet here.</EmptyState>}
        </div>
      </div>
      <div className="grid split" style={{ marginTop: 14 }}>
        <div>
          {show("activity") && (
          <GroupedList title="Recent events">
            {data.recent_events?.length ? (
              data.recent_events.map((e) => (
                <GroupedRow
                  key={e.id}
                  icon={<EventIcon />}
                  tone={severityTone(e.severity)}
                  label={e.title}
                  description={fmt(e.created_at)}
                  trailing={<span className={`pill ${severityTone(e.severity)}`}>{e.severity}</span>}
                />
              ))
            ) : (
              <div className="settings-row">
                <span className="row-body">
                  <span className="row-description">
                    No events yet. Start the <a href="/onboarding">Get started</a> path or run the simulator.
                  </span>
                </span>
              </div>
            )}
          </GroupedList>
          )}
        </div>
        <div>
          {widgets.includes("activity") && (
          <GroupedList title="Activity">
            {data.recent_activity?.length ? (
              data.recent_activity.map((a) => (
                <GroupedRow
                  key={a.id}
                  icon={<ActivityIcon />}
                  tone="stale"
                  label={<>{a.action} <span className="row-description" style={{ display: "inline", fontWeight: 500 }}>· {a.actor}</span></>}
                  description={a.detail || a.object}
                />
              ))
            ) : (
              <div className="settings-row"><span className="row-body"><span className="row-description">No activity yet.</span></span></div>
            )}
          </GroupedList>
          )}
        </div>
      </div>
    </>
  );
}
