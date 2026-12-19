// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useEffect, useMemo, useState } from "react";
import { api, EventItem } from "../lib/api";
import { fmt } from "../components/Shell";
import { EmptyState, Ring, Sparkline } from "../components/art";
import { StatTile } from "../components/charts";

function sevClass(sev: string) {
  return sev === "critical" ? "diag-sev--critical" : sev === "warning" ? "diag-sev--warning" : "diag-sev--info";
}

function DiagLine({ e }: { e: EventItem }) {
  return (
    <div className="diag-line">
      <span className="diag-ts">{fmt(e.created_at)}</span>
      <span className={`diag-sev ${sevClass(e.severity)}`}>{e.severity}</span>
      <span className="diag-kind">{e.kind}</span>
      <span className="diag-title">{e.title}</span>
      {e.body && <span className="diag-body">{e.body}</span>}
    </div>
  );
}

export default function Diagnostics() {
  const [rows, setRows] = useState<EventItem[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => { api<EventItem[]>("/api/v1/events").then(setRows); }, []);
  const filtered = useMemo(() => rows.filter((r) => `${r.title} ${r.body} ${r.kind}`.toLowerCase().includes(q.toLowerCase())), [rows, q]);
  const count = (sev: string) => rows.filter((r) => r.severity === sev).length;
  const crit = count("critical");
  const warn = count("warning");
  const info = rows.length - crit - warn;
  const buckets = useMemo(() => {
    if (rows.length < 2) return [] as number[];
    const ts = rows.map((r) => new Date(r.created_at).getTime());
    const lo = Math.min(...ts);
    const span = Math.max(...ts) - lo || 1;
    const out = new Array<number>(16).fill(0);
    for (const t of ts) out[Math.min(15, Math.floor(((t - lo) / span) * 16))]++;
    return out;
  }, [rows]);
  return (
    <>
      <div className="topbar"><div><h1>Diagnostics</h1><p className="lede">Searchable operational log. Dark surface, readable type.</p></div></div>
      {rows.length > 0 && (
        <div className="pc-strip">
          <StatTile label="Events" value={rows.length} sub="in the log" tone="accent">
            {buckets.length > 0 && <div className="stat-spark"><Sparkline data={buckets} label={`Event volume over time, ${buckets.length} buckets`} /></div>}
          </StatTile>
          <StatTile label="Critical" value={crit} sub="need attention" tone={crit ? "bad" : "stale"} />
          <StatTile label="Warnings" value={warn} sub="worth a look" tone={warn ? "warn" : "stale"} />
          <div className="stat-card" style={{ ["--tone" as string]: "var(--accent)" }}>
            <div className="stat-top"><span>Severity mix</span></div>
            <div className="pc-center">
              <Ring size={92} thickness={11} segments={[{ value: crit, tone: "bad", label: "critical" }, { value: warn, tone: "warn", label: "warning" }, { value: info, tone: "ok", label: "info" }]} />
            </div>
          </div>
        </div>
      )}
      {!rows.length && <EmptyState kind="generic" title="No events yet">Operational events will be listed here as they happen.</EmptyState>}
      <div className="diag">
        <div className="diag-bar">
          <span className="diag-dot diag-dot--red" />
          <span className="diag-dot diag-dot--yellow" />
          <span className="diag-dot diag-dot--green" />
          <span className="diag-bar-title">events — yard</span>
        </div>
        <div className="diag-body-wrap">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter logs" />
          <div className="diag-log">
            {filtered.length ? filtered.map((e) => <DiagLine key={e.id} e={e} />) : <p className="diag-empty">No matching events.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
