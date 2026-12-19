// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { FormEvent, useEffect, useState } from "react";
import { Icon } from "../components/icons";
import { api } from "../lib/api";
import { EmptyState } from "../components/art";

type Playbook = { id: string; name: string; body: string };
type Run = { id: string; status: string; step_index: number; error?: string };
type Asset = { id: string; name: string };
type Conn = { id: string; name: string };

type Step = { action: string; payload: string };

function yamlFor(name: string, steps: Step[]) {
  const lines = [`name: ${name || "Playbook"}`, "steps:"];
  for (const step of steps) {
    lines.push(`  - action: ${step.action || "diagnostics.read"}`);
    if (step.payload && step.payload !== "{}") lines.push(`    payload: '${step.payload.split("'").join("''")}'`);
  }
  return lines.join("\n") + "\n";
}

export default function Playbooks() {
  const [rows, setRows] = useState<Playbook[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [conns, setConns] = useState<Conn[]>([]);
  const [name, setName] = useState("Restart pump");
  const [steps, setSteps] = useState<Step[]>([
    { action: "diagnostics.read", payload: "{}" },
    { action: "reboot", payload: "{}" },
  ]);
  const body = yamlFor(name, steps);
  const [assetId, setAssetId] = useState("");
  const [connId, setConnId] = useState("");
  const [msg, setMsg] = useState("");
  const [lastRun, setLastRun] = useState("");

  async function load() {
    const [list, found, cs] = await Promise.all([
      api<Playbook[]>("/api/v1/playbooks"),
      api<Asset[]>("/api/v1/assets"),
      api<Conn[]>("/api/v1/connectors"),
    ]);
    setRows(list);
    setAssets(found);
    setConns(cs);
    setAssetId((id) => id || found[0]?.id || "");
    setConnId((id) => id || cs[0]?.id || "");
  }
  useEffect(() => { load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await api("/api/v1/playbooks", { method: "POST", body: JSON.stringify({ body }) });
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save");
    }
  }

  async function run(id: string, dry: boolean) {
    setMsg("");
    try {
      const out = await api<{ run: Run }>(`/api/v1/playbooks/${id}/run`, {
        method: "POST",
        body: JSON.stringify({ asset_id: assetId, connector_id: connId, dry_run: dry }),
      });
      setLastRun(out.run.id);
      setMsg(`${dry ? "Dry run" : "Run"} ${out.run.status}`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Run failed");
    }
  }

  async function approve() {
    setMsg("");
    if (!lastRun) {
      setMsg("Run a playbook first");
      return;
    }
    try {
      await api(`/api/v1/playbook-runs/${lastRun}/approve`, { method: "POST" });
      setMsg("Approved");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Approve failed");
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Playbooks</h1>
          <p className="lede">Ordered steps. A dry run does not enqueue work. Reboot and similar steps wait for a second operator.</p>
        </div>
      </div>
      <form className="card pl-builder" onSubmit={create} style={{ marginBottom: 14 }}>
        <div className="plb-head">
          <h2>New playbook</h2>
          <p className="lede">Add steps in the order they should run.</p>
        </div>
        <label className="plb-field">
          <span>Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Restart pump" />
        </label>
        <ol className="plb-steps" aria-label="Steps">
          {steps.map((step, i) => (
            <li key={i} className="plb-step">
              <span className="plb-num" aria-hidden="true">{i + 1}</span>
              <input
                className="plb-action"
                aria-label={`Action ${i + 1}`}
                placeholder="action, e.g. diagnostics.read"
                value={step.action}
                onChange={(e) => {
                  const next = [...steps];
                  next[i] = { ...step, action: e.target.value };
                  setSteps(next);
                }}
              />
              <input
                className="plb-payload"
                aria-label={`Payload ${i + 1}`}
                placeholder="{}"
                spellCheck={false}
                value={step.payload}
                onChange={(e) => {
                  const next = [...steps];
                  next[i] = { ...step, payload: e.target.value };
                  setSteps(next);
                }}
              />
              <span className="plb-tools">
                <button className="plb-icon" type="button" title="Move up" aria-label={`Move step ${i + 1} up`} disabled={i === 0} onClick={() => {
                  const next = [...steps];
                  [next[i - 1], next[i]] = [next[i], next[i - 1]];
                  setSteps(next);
                }}><Icon name="arrowUp" size={15} /></button>
                <button className="plb-icon plb-remove" type="button" title="Remove step" aria-label={`Remove step ${i + 1}`} onClick={() => setSteps(steps.filter((_, j) => j !== i))} disabled={steps.length === 1}><Icon name="close" size={15} /></button>
              </span>
            </li>
          ))}
        </ol>
        <button className="plb-add" type="button" onClick={() => setSteps([...steps, { action: "", payload: "{}" }])}>
          <Icon name="plus" size={15} /> Add step
        </button>
        <div className="plb-preview">
          <span>YAML preview</span>
          <pre>{body}</pre>
        </div>
        <div className="plb-foot">
          <label className="plb-field">
            <span>Asset</span>
            <select value={assetId} onChange={(e) => setAssetId(e.target.value)}>
              {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </label>
          <label className="plb-field">
            <span>Connector</span>
            <select value={connId} onChange={(e) => setConnId(e.target.value)}>
              {conns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <button className="btn accent" type="submit">Save playbook</button>
        </div>
        {msg && <p className="lede">{msg}</p>}
      </form>
      {rows.length > 0 ? (
        <ul className="pl-cards" aria-label="Saved playbooks">
          {rows.map((p) => {
            const acts = (p.body.match(/^\s*-\s*action:\s*(.+)$/gm) || []).map((l) => l.replace(/^\s*-\s*action:\s*/, ""));
            return (
              <li className="card pl-rule" key={p.id}>
                <div className="pl-rule-head"><h2>{p.name}</h2></div>
                {acts.length > 0 && (
                  <ol className="pl-flow pl-steps" aria-label="Steps">
                    {acts.map((a, i) => (
                      <li key={i}>
                        {i > 0 && <svg className="pl-link" width="28" height="14" viewBox="0 0 28 14" aria-hidden="true"><path d="M0 7h22M16 2l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                        <span className="pl-chip pl-chip-action"><small>{i + 1}</small><b>{a}</b></span>
                      </li>
                    ))}
                  </ol>
                )}
                <div className="row-actions">
                  <button className="btn small ghost" type="button" onClick={() => run(p.id, true)}>Dry run</button>
                  <button className="btn small accent" type="button" onClick={() => run(p.id, false)}>Run</button>
                  <button className="btn small ghost" type="button" onClick={approve}>Approve</button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="card"><EmptyState kind="automation" title="No playbooks yet">Build one above, add ordered steps, then save it to run or dry-run it.</EmptyState></div>
      )}
    </>
  );
}
