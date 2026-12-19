// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

// Time-series area chart: smooth line, gradient fill, axis ticks, hover/keyboard
// crosshair with a value tooltip. Draws only the points it is given.

import { KeyboardEvent, PointerEvent, ReactNode, useId, useMemo, useRef, useState } from "react";
import { toneColor, type Tone } from "./art";

export type TimePoint = { t: number; v: number };

const W = 720;
const H = 240;
const PAD = { l: 48, r: 16, t: 14, b: 28 };

function niceNum(n: number): string {
  const a = Math.abs(n);
  if (a >= 1000) return n.toFixed(0);
  if (a >= 100) return n.toFixed(0);
  if (a >= 10) return n.toFixed(1);
  return n.toFixed(2);
}

function timeLabel(t: number, spanMs: number): string {
  const d = new Date(t);
  if (spanMs > 36 * 3600_000) return d.toLocaleDateString([], { month: "short", day: "numeric" });
  if (spanMs < 10 * 60_000) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function AreaChart({ points, unit = "", tone = "accent", label }: { points: TimePoint[]; unit?: string; tone?: Tone; label: string }) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const g = useMemo(() => {
    const pts = [...points].sort((a, b) => a.t - b.t);
    if (!pts.length) return null;
    let lo = Math.min(...pts.map((p) => p.v));
    let hi = Math.max(...pts.map((p) => p.v));
    if (lo === hi) { lo -= 1; hi += 1; }
    const padV = (hi - lo) * 0.1;
    lo -= padV; hi += padV;
    const t0 = pts[0].t;
    const t1 = pts[pts.length - 1].t;
    const span = t1 - t0 || 1;
    const x = (t: number) => (pts.length === 1 ? (PAD.l + W - PAD.r) / 2 : PAD.l + ((t - t0) / span) * (W - PAD.l - PAD.r));
    const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
    const xy = pts.map((p) => [x(p.t), y(p.v)] as const);
    let d = `M${xy[0][0]},${xy[0][1]}`;
    for (let i = 1; i < xy.length; i++) {
      const cx = (xy[i - 1][0] + xy[i][0]) / 2;
      d += ` C${cx},${xy[i - 1][1]} ${cx},${xy[i][1]} ${xy[i][0]},${xy[i][1]}`;
    }
    const base = H - PAD.b;
    const area = `${d} L${xy[xy.length - 1][0]},${base} L${xy[0][0]},${base} Z`;
    const yt = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
    const xt = [0, 1, 2, 3, 4].map((k) => t0 + (span * k) / 4);
    return { pts, xy, d, area, yt, xt, y, x, span, min: Math.min(...pts.map((p) => p.v)), max: Math.max(...pts.map((p) => p.v)) };
  }, [points]);

  if (!g) return null;
  const c = toneColor(tone);
  const last = g.pts[g.pts.length - 1];
  const idx = hover ?? -1;

  function nearest(clientX: number) {
    const r = ref.current?.getBoundingClientRect();
    if (!r || !g) return null;
    const px = ((clientX - r.left) / r.width) * W;
    let best = 0;
    let dist = Infinity;
    g.xy.forEach(([x], i) => { const dd = Math.abs(x - px); if (dd < dist) { dist = dd; best = i; } });
    return best;
  }
  function onMove(e: PointerEvent<SVGSVGElement>) { setHover(nearest(e.clientX)); }
  function onKey(e: KeyboardEvent<SVGSVGElement>) {
    if (!g) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); setHover((h) => Math.max(0, (h ?? g.pts.length) - 1)); }
    else if (e.key === "ArrowRight") { e.preventDefault(); setHover((h) => Math.min(g.pts.length - 1, (h ?? -1) + 1)); }
    else if (e.key === "Escape") setHover(null);
  }

  const hp = idx >= 0 ? g.pts[idx] : null;
  const hxy = idx >= 0 ? g.xy[idx] : null;
  const summary = `${label}: ${g.pts.length} points, latest ${niceNum(last.v)} ${unit}, min ${niceNum(g.min)}, max ${niceNum(g.max)}`;

  return (
    <div className="pc-area">
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={summary}
        tabIndex={0}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`ag${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity=".34" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </linearGradient>
        </defs>
        {g.yt.map((v, i) => (
          <g key={i}>
            <line className="pc-grid" x1={PAD.l} x2={W - PAD.r} y1={g.y(v)} y2={g.y(v)} />
            <text className="pc-tick" x={PAD.l - 8} y={g.y(v) + 4} textAnchor="end">{niceNum(v)}</text>
          </g>
        ))}
        {g.xt.map((t, i) => (
          <text key={i} className="pc-tick" x={g.x(t)} y={H - 8} textAnchor={i === 0 ? "start" : i === g.xt.length - 1 ? "end" : "middle"}>{timeLabel(t, g.span)}</text>
        ))}
        <path className="pc-area-fill" d={g.area} fill={`url(#ag${id})`} />
        {g.pts.length > 1 ? (
          <path className="pc-area-line" d={g.d} fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        ) : (
          <circle cx={g.xy[0][0]} cy={g.xy[0][1]} r="4" fill={c} />
        )}
        {hxy && (
          <g>
            <line className="pc-cross" x1={hxy[0]} x2={hxy[0]} y1={PAD.t} y2={H - PAD.b} />
            <circle cx={hxy[0]} cy={hxy[1]} r="5" fill="var(--surface)" stroke={c} strokeWidth="2.5" />
          </g>
        )}
      </svg>
      {hp && hxy && (
        <div className="pc-tip" role="status" style={{ left: `${(hxy[0] / W) * 100}%`, top: `${(hxy[1] / H) * 100}%` }}>
          <strong>{niceNum(hp.v)} {unit}</strong>
          <span>{new Date(hp.t).toLocaleString()}</span>
        </div>
      )}
      <dl className="pc-area-sum">
        <div><dt>Latest</dt><dd>{niceNum(last.v)} {unit}</dd></div>
        <div><dt>Min</dt><dd>{niceNum(g.min)}</dd></div>
        <div><dt>Max</dt><dd>{niceNum(g.max)}</dd></div>
        <div><dt>Points</dt><dd>{g.pts.length}</dd></div>
      </dl>
    </div>
  );
}

const TONE_CSS: Record<Tone, string> = { accent: "accent", ok: "ok", warn: "warn", bad: "bad", stale: "stale", indigo: "sys-indigo", teal: "sys-teal" };

/** Summary tile in the Overview stat-card style, with an optional sparkline slot. */
export function StatTile({ label, value, sub, tone = "accent", icon, children }: { label: string; value: ReactNode; sub?: ReactNode; tone?: Tone; icon?: ReactNode; children?: ReactNode }) {
  return (
    <div className="stat-card" style={{ ["--tone" as string]: `var(--${TONE_CSS[tone]})` }}>
      <div className="stat-top"><span>{label}</span><span className="stat-ico" aria-hidden="true">{icon ?? <DotIcon />}</span></div>
      <div className="stat-num">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
      {children}
    </div>
  );
}

function DotIcon() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 11l3.5-4 3 2.5L14 4" /></svg>;
}
