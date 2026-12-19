// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Bars, EmptyState, Gauge } from "../components/art";
import { StatTile } from "../components/charts";

type Report = {
  energy_cents: number;
  downtime_cents: number;
  repair_cents: number;
  replacement_cents: number;
  carbon_grams: number;
  forecast_cents: number;
};

function dollars(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function Cost() {
  const [row, setRow] = useState<Report | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api<Report>("/api/v1/reports/cost").then(setRow).catch((e: Error) => setErr(e.message));
  }, []);

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Cost</h1>
          <p className="lede">Energy, open-incident downtime, and repair next to replacement.</p>
        </div>
      </div>
      {err && <p className="lede">{err}</p>}
      {row && (
        <>
          <div className="pc-strip">
            <StatTile label="Energy" value={dollars(row.energy_cents)} sub="consumption to date" tone="accent" />
            <StatTile label="Downtime" value={dollars(row.downtime_cents)} sub="open incidents" tone={row.downtime_cents ? "bad" : "stale"} />
            <StatTile label="Carbon" value={`${row.carbon_grams.toFixed(0)} g`} sub="estimated emissions" tone="teal" />
            <StatTile label="7-day forecast" value={dollars(row.forecast_cents)} sub="projected spend" tone="indigo" />
          </div>
          <div className="pc-two">
            <div className="pc-surface">
              <div className="pc-head"><h2>Where the money goes</h2></div>
              <Bars rows={[
                { label: "Energy", value: row.energy_cents / 100, tone: "accent" },
                { label: "Downtime", value: row.downtime_cents / 100, tone: "bad" },
                { label: "Repair", value: row.repair_cents / 100, tone: "ok" },
                { label: "Replacement", value: row.replacement_cents / 100, tone: "warn" },
                { label: "7-day forecast", value: row.forecast_cents / 100, tone: "indigo" },
              ]} />
            </div>
            <div className="pc-surface">
              <div className="pc-head"><h2>Repair vs replace</h2></div>
              {row.replacement_cents > 0 ? (
                <div className="pc-center">
                  <Gauge value={Math.min(100, Math.round((row.repair_cents / row.replacement_cents) * 100))} unit="%" tone={row.repair_cents <= row.replacement_cents ? "ok" : "bad"} label="repair as share of replacement" />
                  <div className="pc-legend">
                    <span>Repair {dollars(row.repair_cents)}</span>
                    <span>Replace {dollars(row.replacement_cents)}</span>
                  </div>
                </div>
              ) : (
                <EmptyState kind="cost" title="Nothing to compare">No replacement cost is on record yet.</EmptyState>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
