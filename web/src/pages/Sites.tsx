// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { FormEvent, useEffect, useState } from "react";
import { api, Asset, Site } from "../lib/api";
import { EmptyState } from "../components/art";
import LocationPicker from "../components/LocationPicker";

const KINDS = ["factory", "warehouse", "office", "customer", "site"];

const empty = { name: "", kind: "factory", address: "", latitude: "", longitude: "" };

export default function Sites() {
  const [rows, setRows] = useState<Site[]>([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [form, setForm] = useState(empty);
  const [pickOpen, setPickOpen] = useState(false);
  const [assets, setAssets] = useState<Asset[]>([]);

  async function load() {
    setRows(await api<Site[]>("/api/v1/sites"));
    try {
      setAssets(await api<Asset[]>("/api/v1/assets"));
    } catch {
      setAssets([]);
    }
  }
  useEffect(() => { load(); }, []);

  function startEdit(s: Site) {
    setEditId(s.id);
    setForm({
      name: s.name,
      kind: s.kind,
      address: s.address || "",
      latitude: s.latitude != null ? String(s.latitude) : "",
      longitude: s.longitude != null ? String(s.longitude) : "",
    });
    setOpen(true);
    setPickOpen(false);
    setErr("");
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setErr("Geolocation is not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, latitude: String(pos.coords.latitude), longitude: String(pos.coords.longitude) }));
        setErr("");
      },
      (geoErr) => setErr(`Location unavailable: ${geoErr.message}`),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setErr("");
    if (!form.name.trim()) {
      setErr("Name is required");
      return;
    }
    const body: Record<string, unknown> = {
      name: form.name.trim(),
      kind: form.kind,
      address: form.address.trim(),
      timezone: "UTC",
    };
    if (form.latitude) body.latitude = Number(form.latitude);
    if (form.longitude) body.longitude = Number(form.longitude);
    try {
      if (editId) {
        await api(`/api/v1/sites/${editId}`, { method: "PATCH", body: JSON.stringify(body) });
      } else {
        await api<Site>("/api/v1/sites", { method: "POST", body: JSON.stringify(body) });
      }
      setForm(empty);
      setEditId(null);
      setOpen(false);
      await load();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "save failed");
    }
  }

  async function remove(s: Site) {
    if (!confirm(`Delete site ${s.name}?`)) return;
    await api(`/api/v1/sites/${s.id}`, { method: "DELETE" });
    await load();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Sites</h1>
          <p className="lede">Factories, warehouses, offices, and customer locations.</p>
        </div>
        <button className="btn accent" type="button" onClick={() => { setOpen((v) => !v); setEditId(null); setForm(empty); setPickOpen(false); setErr(""); }}>
          {open && !editId ? "Cancel" : "Add site"}
        </button>
      </div>
      {open && (
        <form className="card form-card" onSubmit={save} style={{ marginBottom: 16 }}>
          <h2>{editId ? "Edit site" : "New site"}</h2>
          <div className="form-grid">
            <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label>Kind
              <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                {KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
            <label className="span-2">Address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
            <label>Latitude<input type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} /></label>
            <label>Longitude<input type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} /></label>
            <div className="location-toggle-row" style={{ gridColumn: "1 / -1" }}>
              <button type="button" className="btn small ghost" onClick={locateMe}>Use my location</button>
              <button type="button" className="btn small ghost" onClick={() => setPickOpen((v) => !v)}>
                {pickOpen ? "Hide map" : "Pick on map"}
              </button>
            </div>
            {pickOpen && (
              <div style={{ gridColumn: "1 / -1" }}>
                <LocationPicker
                  latitude={form.latitude ? Number(form.latitude) : undefined}
                  longitude={form.longitude ? Number(form.longitude) : undefined}
                  onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: String(lat), longitude: String(lng) }))}
                />
              </div>
            )}
          </div>
          {err && <p className="form-error">{err}</p>}
          <div className="row-actions" style={{ marginTop: 12 }}>
            <button className="btn accent" type="submit">{editId ? "Save" : "Create site"}</button>
            {editId && <button className="btn ghost" type="button" onClick={() => { setOpen(false); setEditId(null); setPickOpen(false); }}>Cancel</button>}
          </div>
        </form>
      )}
      <div className="pp-grid">
        {rows.map((s, idx) => {
          const mine = assets.filter((a) => a.site_id === s.id);
          const attn = mine.filter((a) => a.health === "critical" || a.health === "degraded" || a.health === "stale").length;
          return (
            <article className="pp-card" key={s.id} style={{ animationDelay: `${Math.min(idx, 8) * 40}ms` }}>
              <div className={`pp-card-head pp-hue-${idx % 5}`} aria-hidden="true">
                <span className="pp-card-ico">{s.name.slice(0, 1).toUpperCase()}</span>
                <span className="pp-card-grid" />
              </div>
              <div className="pp-card-body">
                <p className="kicker">{s.kind}</p>
                <h2 className="pp-card-title">{s.name}</h2>
                <p className="lede">{s.address || "No address"}</p>
                {(s.latitude != null && s.longitude != null) && (
                  <p className="lede pp-mono">{s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}</p>
                )}
                <div className="pp-card-stats">
                  <span className="pp-chip pp-chip-accent"><b>{mine.length}</b> {mine.length === 1 ? "asset" : "assets"}</span>
                  {attn > 0 && <span className="pp-chip pp-chip-warn"><i aria-hidden="true" /><b>{attn}</b> need attention</span>}
                </div>
                <div className="row-actions" style={{ marginTop: 12 }}>
                  <button type="button" className="btn small ghost" onClick={() => startEdit(s)}>Edit</button>
                  <button type="button" className="btn small ghost" onClick={() => remove(s)}>Delete</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {!rows.length && (
        <div className="card">
          <EmptyState kind="sites" title="No sites yet" action={<button type="button" className="btn accent" onClick={() => { setOpen(true); setEditId(null); setForm(empty); }}>Add the first site</button>}>
            Sites are the factories, warehouses and offices your assets live in.
          </EmptyState>
        </div>
      )}
    </>
  );
}
