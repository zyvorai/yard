// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useEffect, useMemo, useState } from "react";
import { api, Observation, Telemetry } from "../lib/api";
import { fmt } from "../components/Shell";
import { useCoalesced, useYardStream } from "../lib/stream";
import { EmptyState, Ring } from "../components/art";
import { AreaChart, StatTile } from "../components/charts";

const RANGE_PRESETS: { label: string; hours: number }[] = [
  { label: "1h", hours: 1 },
  { label: "24h", hours: 24 },
  { label: "7d", hours: 24 * 7 },
];

function showValue(p: { value: number; unit: string; value_kind?: string; value_text?: string }) {
  if (p.value_kind === "text" || p.value_kind === "bool" || p.value_kind === "histogram") return p.value_text || "";
  return `${p.value.toFixed(2)} ${p.unit}`.trim();
}

export default function TelemetryPage() {
  const [rows, setRows] = useState<Telemetry[]>([]);

  async function load() {
    setRows(await api<Telemetry[]>("/api/v1/telemetry"));
  }
  useEffect(() => { load(); }, []);
  const reloadSoon = useCoalesced(load);
  useYardStream((ev) => {
    if (ev.kind === "observation" || ev.kind === "asset.health") reloadSoon();
  });

  const grouped = useMemo(() => {
    const m = new Map<string, Telemetry[]>();
    for (const r of rows) {
      const arr = m.get(r.asset_name) || [];
      arr.push(r);
      m.set(r.asset_name, arr);
    }
    return [...m.entries()];
  }, [rows]);

  const fresh = useMemo(() => rows.filter((r) => r.fresh).length, [rows]);

  const assets = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of rows) m.set(r.asset_id, r.asset_name);
    return [...m.entries()].map(([id, name]) => ({ id, name }));
  }, [rows]);

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Telemetry</h1>
          <p className="lede">Measurements, freshness, and quality. Stale points never look healthy.</p>
        </div>
      </div>
      {rows.length > 0 && (
        <div className="pc-strip">
          <StatTile label="Signals" value={rows.length} sub={`${grouped.length} asset${grouped.length === 1 ? "" : "s"} reporting`} tone="accent" />
          <StatTile label="Fresh" value={fresh} sub="reporting on time" tone="ok" />
          <StatTile label="Stale" value={rows.length - fresh} sub={rows.length - fresh ? "quiet, not healthy" : "none quiet"} tone={rows.length - fresh ? "warn" : "stale"} />
          <div className="stat-card" style={{ ["--tone" as string]: "var(--ok)" }}>
            <div className="stat-top"><span>Freshness</span></div>
            <div className="pc-center">
              <Ring size={92} thickness={11} segments={[{ value: fresh, tone: "ok", label: "fresh" }, { value: rows.length - fresh, tone: "warn", label: "stale" }]} center={<strong>{Math.round((fresh / rows.length) * 100)}%</strong>} />
            </div>
          </div>
        </div>
      )}
      {grouped.map(([name, pts]) => (
        <div className="pc-surface" key={name}>
          <div className="pc-head"><h2>{name}</h2></div>
          <div className="pc-signals">
            {pts.map((p, i) => (
              <div className={`pc-signal ${p.fresh ? "" : "stale"}`} key={i} title={`${p.capability} · ${fmt(p.observed_at)}`}>
                <span className="n">{p.capability}</span>
                <span className="v">{showValue(p)}</span>
                <span className="s">{p.fresh ? "fresh" : "stale"} · {p.quality}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      {!rows.length && (
        <EmptyState kind="telemetry" title="No observations yet">Telemetry appears here as soon as assets report. Run the simulator to see it fill in.</EmptyState>
      )}
      <HistoryDashboard assets={assets} rows={rows} />
      {rows.length > 0 && <div className="card table-wrap">
        <table>
          <thead><tr><th>Asset</th><th>Signal</th><th>Value</th><th>Quality</th><th>Fresh</th><th>Observed</th><th>Source</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.asset_name}</td>
                <td>{r.capability}</td>
                <td>{showValue(r)}</td>
                <td>{r.quality}</td>
                <td><span className={`pill ${r.fresh ? "ok" : "stale"}`}>{r.fresh ? "fresh" : "stale"}</span></td>
                <td>{fmt(r.observed_at)}</td>
                <td>{r.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
    </>
  );
}

function HistoryDashboard({ assets, rows }: { assets: { id: string; name: string }[]; rows: Telemetry[] }) {
  const [assetId, setAssetId] = useState("");
  const [capability, setCapability] = useState("");
  const [hours, setHours] = useState(24);
  const [points, setPoints] = useState<Observation[]>([]);

  const capabilities = useMemo(
    () => [...new Set(rows.filter((r) => r.asset_id === assetId).map((r) => r.capability))],
    [rows, assetId],
  );

  useEffect(() => {
    if (!assetId && assets.length) setAssetId(assets[0].id);
  }, [assets, assetId]);
  useEffect(() => {
    if (capabilities.length && !capabilities.includes(capability)) setCapability(capabilities[0]);
  }, [capabilities, capability]);

  useEffect(() => {
    if (!assetId || !capability) { setPoints([]); return; }
    const to = new Date();
    const from = new Date(to.getTime() - hours * 3600_000);
    api<Observation[]>(
      `/api/v1/assets/${assetId}/observations?capability=${encodeURIComponent(capability)}&from=${from.toISOString()}&to=${to.toISOString()}`,
    ).then(setPoints);
  }, [assetId, capability, hours]);

  const ordered = useMemo(
    () => [...points].filter((p) => !p.value_kind || p.value_kind === "number").reverse(),
    [points],
  );

  return (
    <div className="pc-surface">
      <div className="pc-head">
        <h2>Signal history</h2>
        <div className="row-actions">
          <select value={assetId} onChange={(e) => setAssetId(e.target.value)}>
            {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select value={capability} onChange={(e) => setCapability(e.target.value)}>
            {capabilities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {RANGE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`btn small ${hours === p.hours ? "accent" : "ghost"}`}
              onClick={() => setHours(p.hours)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      {ordered.length ? (
        <AreaChart
          points={ordered.map((p) => ({ t: new Date(p.observed_at).getTime(), v: p.value }))}
          unit={ordered[0].unit}
          label={`${capability} history`}
        />
      ) : points.length ? (
        <p className="empty">{showValue(points[0])}</p>
      ) : (
        <EmptyState kind="telemetry" title="No data in this range">No observations for this asset and signal in the selected range. Try a longer range.</EmptyState>
      )}
    </div>
  );
}
