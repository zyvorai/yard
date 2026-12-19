// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

// Shared graphics for the console: logo mark, small charts and illustrated
// empty states. Everything is drawn in SVG and styled with the theme tokens, so
// it follows light and dark with no image files. Motion is CSS-driven and is
// switched off by `prefers-reduced-motion` (see styles/art.css).

import { useId, useMemo, type ReactNode } from "react";

export type Tone = "accent" | "ok" | "warn" | "bad" | "stale" | "indigo" | "teal";

const TONE_VAR: Record<Tone, string> = {
  accent: "var(--accent)",
  ok: "var(--ok)",
  warn: "var(--warn)",
  bad: "var(--bad)",
  stale: "var(--stale)",
  indigo: "var(--sys-indigo)",
  teal: "var(--sys-teal)",
};

export function toneColor(t: Tone): string {
  return TONE_VAR[t];
}

/** The Yard app icon (a rail-yard switch drawn as a Y). */
export function YardMark({ size = 32, title = "Yard" }: { size?: number; title?: string }) {
  return <img className="yard-mark" src="/logo.svg" width={size} height={size} alt={title} />;
}

function reducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ------------------------------------------------------------ Sparkline */

/** Smooth area sparkline. `data` is a plain series; empty or one-point series draw a flat baseline. */
export function Sparkline({
  data,
  tone = "accent",
  width = 120,
  height = 36,
  fill = true,
  label,
}: {
  data: number[];
  tone?: Tone;
  width?: number;
  height?: number;
  fill?: boolean;
  label?: string;
}) {
  const id = useId().replace(/:/g, "");
  const { line, area } = useMemo(() => {
    const pad = 3;
    const pts = data.length > 1 ? data : [0, 0];
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = max - min || 1;
    const x = (i: number) => pad + (i * (width - pad * 2)) / (pts.length - 1);
    const y = (v: number) => height - pad - ((v - min) / span) * (height - pad * 2);
    let d = `M${x(0)},${y(pts[0])}`;
    for (let i = 1; i < pts.length; i++) {
      const cx = (x(i - 1) + x(i)) / 2;
      d += ` C${cx},${y(pts[i - 1])} ${cx},${y(pts[i])} ${x(i)},${y(pts[i])}`;
    }
    return { line: d, area: `${d} L${x(pts.length - 1)},${height} L${x(0)},${height} Z` };
  }, [data, width, height]);
  const c = TONE_VAR[tone];
  return (
    <svg className="spark-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label || "trend"}>
      <defs>
        <linearGradient id={`sg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity=".32" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#sg${id})`} />}
      <path className="spark-line" d={line} fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
    </svg>
  );
}

/* ---------------------------------------------------------------- Gauge */

/** Semicircle gauge, `value` and `max` in the same unit. */
export function Gauge({
  value,
  max = 100,
  tone = "accent",
  size = 160,
  unit = "",
  label,
}: {
  value: number;
  max?: number;
  tone?: Tone;
  size?: number;
  unit?: string;
  label?: string;
}) {
  const r = 70;
  const cx = 80;
  const cy = 84;
  const frac = Math.max(0, Math.min(1, max ? value / max : 0));
  const arc = `M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`;
  return (
    <div className="gauge" style={{ width: size }}>
      <svg viewBox="0 0 160 100" role="img" aria-label={`${label || "value"} ${value}${unit}`}>
        <path d={arc} className="gauge-track" fill="none" strokeWidth="12" strokeLinecap="round" pathLength={1} />
        <path d={arc} className="gauge-fill" fill="none" stroke={TONE_VAR[tone]} strokeWidth="12" strokeLinecap="round" pathLength={1} strokeDasharray={`${frac} 1`} />
      </svg>
      <div className="gauge-read">
        <strong>{Number.isInteger(value) ? value : value.toFixed(1)}<small>{unit}</small></strong>
        {label && <span>{label}</span>}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Ring */

export type RingSegment = { value: number; tone: Tone; label?: string };

/** Donut for part-of-whole (asset health by state). `center` renders inside the hole. */
export function Ring({ segments, size = 148, thickness = 14, center }: { segments: RingSegment[]; size?: number; thickness?: number; center?: ReactNode }) {
  const total = segments.reduce((a, s) => a + Math.max(0, s.value), 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="ring" style={{ width: size, height: size, ["--ring" as string]: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={segments.map((s) => `${s.label || s.tone} ${s.value}`).join(", ")}>
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} />
        {total > 0 &&
          segments.map((s, i) => {
            if (s.value <= 0) return null;
            const len = (s.value / total) * c;
            const gap = segments.filter((x) => x.value > 0).length > 1 ? 3 : 0;
            const el = (
              <circle
                key={i}
                className="ring-seg"
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={TONE_VAR[s.tone]}
                strokeWidth={thickness}
                strokeLinecap="round"
                strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
            offset += len;
            return el;
          })}
      </svg>
      {center && <div className="ring-center">{center}</div>}
    </div>
  );
}

/* ------------------------------------------------------------ Bars chart */

/** Compact horizontal bars for a few labelled counts. */
export function Bars({ rows }: { rows: { label: string; value: number; tone?: Tone }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.label}>
          <span className="bars-label">{r.label}</span>
          <span className="bars-track"><i style={{ width: `${(r.value / max) * 100}%`, background: TONE_VAR[r.tone || "accent"] }} /></span>
          <span className="bars-value">{r.value}</span>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------- Hero network */

const NODES: { x: number; y: number; tone: Tone; r: number }[] = [
  { x: 120, y: 120, tone: "ok", r: 9 },
  { x: 250, y: 70, tone: "accent", r: 7 },
  { x: 430, y: 95, tone: "ok", r: 10 },
  { x: 540, y: 190, tone: "indigo", r: 8 },
  { x: 90, y: 270, tone: "teal", r: 8 },
  { x: 520, y: 340, tone: "ok", r: 9 },
  { x: 410, y: 450, tone: "warn", r: 8 },
  { x: 215, y: 440, tone: "ok", r: 10 },
  { x: 120, y: 385, tone: "stale", r: 7 },
  { x: 165, y: 205, tone: "accent", r: 6 },
  { x: 480, y: 270, tone: "teal", r: 6 },
];
const HUB = { x: 320, y: 270 };

/** Animated asset network: a hub with devices, sites and sensors around it. Decorative. */
export function HeroNetwork({ className = "" }: { className?: string }) {
  const still = reducedMotion();
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`hero-net ${className}`} viewBox="0 0 640 540" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`hg${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".55" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`lg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".05" />
          <stop offset=".5" stopColor="var(--accent)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--sys-teal)" stopOpacity=".1" />
        </linearGradient>
      </defs>
      <circle cx={HUB.x} cy={HUB.y} r="230" fill={`url(#hg${id})`} className="hero-glow" />
      <g className="hero-orbit hero-orbit-a"><circle cx={HUB.x} cy={HUB.y} r="110" fill="none" strokeDasharray="2 9" /></g>
      <g className="hero-orbit hero-orbit-b"><circle cx={HUB.x} cy={HUB.y} r="185" fill="none" strokeDasharray="1 11" /></g>
      <g className="hero-orbit hero-orbit-c"><circle cx={HUB.x} cy={HUB.y} r="255" fill="none" strokeDasharray="3 14" /></g>
      {NODES.map((n, i) => (
        <path key={`l${i}`} id={`${id}l${i}`} className="hero-link" d={`M${HUB.x},${HUB.y} Q${(HUB.x + n.x) / 2 + (i % 2 ? 26 : -26)},${(HUB.y + n.y) / 2} ${n.x},${n.y}`} fill="none" stroke={`url(#lg${id})`} strokeWidth="1.5" />
      ))}
      {!still &&
        NODES.map((n, i) => (
          <circle key={`p${i}`} r="2.6" fill={TONE_VAR[n.tone]} className="hero-pulse">
            <animateMotion dur={`${3.4 + (i % 5) * 0.7}s`} begin={`${(i * 0.45).toFixed(2)}s`} repeatCount="indefinite" keyPoints={i % 3 === 0 ? "1;0" : "0;1"} keyTimes="0;1" calcMode="linear">
              <mpath href={`#${id}l${i}`} />
            </animateMotion>
          </circle>
        ))}
      {NODES.map((n, i) => (
        <g key={`n${i}`} className="hero-node" style={{ animationDelay: `${i * 0.25}s` }}>
          <circle cx={n.x} cy={n.y} r={n.r + 9} fill={TONE_VAR[n.tone]} opacity=".14" />
          <circle cx={n.x} cy={n.y} r={n.r} fill="var(--surface)" stroke={TONE_VAR[n.tone]} strokeWidth="2.5" />
          <circle cx={n.x} cy={n.y} r={n.r / 2.6} fill={TONE_VAR[n.tone]} />
        </g>
      ))}
      <g className="hero-hub">
        <circle cx={HUB.x} cy={HUB.y} r="46" fill="var(--surface)" stroke="var(--line-strong)" />
        <circle cx={HUB.x} cy={HUB.y} r="58" fill="none" stroke="var(--accent)" strokeOpacity=".35" className="hero-hub-ring" />
        <g transform={`translate(${HUB.x - 26} ${HUB.y - 26}) scale(${52 / 120})`} className="hero-hub-mark">
          <g fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
            <path d="M35 33 L60 61 L85 33" />
            <path d="M60 61 V90" />
          </g>
          <g fill="var(--surface)" stroke="var(--accent)" strokeWidth="6">
            <circle cx="35" cy="33" r="6.5" /><circle cx="85" cy="33" r="6.5" /><circle cx="60" cy="90" r="6.5" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/* --------------------------------------------------- Empty-state art */

export type ArtKind = "incidents" | "work" | "assets" | "map" | "telemetry" | "sites" | "automation" | "cost" | "generic";

/** Duotone illustration for an empty page. Pure SVG, themed through CSS variables. */
export function Illustration({ kind = "generic", size = 168 }: { kind?: ArtKind; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 160 160", "aria-hidden": true, focusable: false } as const;
  const base = (
    <>
      <ellipse className="ill-shadow" cx="80" cy="140" rx="48" ry="7" />
      <circle className="ill-halo" cx="80" cy="78" r="62" />
    </>
  );
  switch (kind) {
    case "incidents":
      return (
        <svg className="ill" {...common}>{base}
          <path className="ill-card" d="M80 26 L124 42 V80 C124 108 104 126 80 136 C56 126 36 108 36 80 V42 Z" />
          <path className="ill-accent" d="M80 36 L114 48 V80 C114 102 98 117 80 126 Z" opacity=".16" />
          <path className="ill-stroke ill-draw" d="M60 82 L74 96 L102 66" fill="none" />
          <circle className="ill-dot ill-float" cx="132" cy="38" r="5" /><circle className="ill-dot2 ill-float2" cx="28" cy="100" r="4" />
        </svg>
      );
    case "work":
      return (
        <svg className="ill" {...common}>{base}
          <rect className="ill-card" x="42" y="30" width="76" height="102" rx="12" />
          <rect className="ill-accent" x="64" y="22" width="32" height="16" rx="6" />
          <g className="ill-line"><rect x="54" y="56" width="52" height="6" rx="3" /><rect x="54" y="74" width="40" height="6" rx="3" /><rect x="54" y="92" width="46" height="6" rx="3" /></g>
          <path className="ill-stroke ill-draw" d="M54 112 L60 118 L72 106" fill="none" />
          <circle className="ill-dot ill-float" cx="130" cy="52" r="5" />
        </svg>
      );
    case "assets":
      return (
        <svg className="ill" {...common}>{base}
          <path className="ill-card" d="M80 34 L118 54 V98 L80 118 L42 98 V54 Z" />
          <path className="ill-accent" d="M80 34 L118 54 L80 74 L42 54 Z" opacity=".35" />
          <path className="ill-stroke" d="M80 74 V118 M42 54 L80 74 L118 54" fill="none" />
          <circle className="ill-dot ill-float" cx="132" cy="44" r="5" /><circle className="ill-dot2 ill-float2" cx="30" cy="110" r="4" />
        </svg>
      );
    case "map":
      return (
        <svg className="ill" {...common}>{base}
          <path className="ill-card" d="M30 52 L62 40 L98 52 L130 40 V108 L98 120 L62 108 L30 120 Z" />
          <path className="ill-line-s" d="M62 40 V108 M98 52 V120" fill="none" />
          <g className="ill-pin ill-float"><path className="ill-accent" d="M80 26 C68 26 60 35 60 46 C60 60 80 80 80 80 C80 80 100 60 100 46 C100 35 92 26 80 26 Z" /><circle cx="80" cy="46" r="7" fill="var(--surface)" /></g>
        </svg>
      );
    case "telemetry":
      return (
        <svg className="ill" {...common}>{base}
          <rect className="ill-card" x="28" y="42" width="104" height="76" rx="14" />
          <path className="ill-stroke ill-draw" d="M40 90 L58 90 L68 64 L82 108 L94 76 L104 90 L122 90" fill="none" />
          <g className="ill-line"><rect x="40" y="52" width="26" height="5" rx="2.5" /></g>
          <circle className="ill-dot ill-float" cx="134" cy="34" r="5" />
        </svg>
      );
    case "sites":
      return (
        <svg className="ill" {...common}>{base}
          <rect className="ill-card" x="34" y="62" width="40" height="64" rx="6" />
          <rect className="ill-card" x="64" y="40" width="52" height="86" rx="6" />
          <g className="ill-line-s"><path d="M76 56 h28 M76 70 h28 M76 84 h28 M76 98 h28 M44 78 h20 M44 92 h20" fill="none" /></g>
          <rect className="ill-accent" x="82" y="108" width="16" height="18" rx="3" />
          <circle className="ill-dot ill-float" cx="132" cy="46" r="5" />
        </svg>
      );
    case "automation":
      return (
        <svg className="ill" {...common}>{base}
          <circle className="ill-card" cx="80" cy="78" r="38" />
          <path className="ill-accent" d="M86 46 L62 84 H80 L74 110 L100 70 H82 Z" />
          <circle className="ill-dot ill-float" cx="130" cy="48" r="5" /><circle className="ill-dot2 ill-float2" cx="32" cy="104" r="4" />
        </svg>
      );
    case "cost":
      return (
        <svg className="ill" {...common}>{base}
          <rect className="ill-card" x="32" y="44" width="96" height="74" rx="14" />
          <g className="ill-bar"><rect x="48" y="86" width="14" height="22" rx="4" /><rect x="70" y="70" width="14" height="38" rx="4" /><rect x="92" y="56" width="14" height="52" rx="4" /></g>
          <circle className="ill-dot ill-float" cx="132" cy="38" r="5" />
        </svg>
      );
    default:
      return (
        <svg className="ill" {...common}>{base}
          <rect className="ill-card" x="38" y="38" width="84" height="84" rx="20" />
          <g fill="none" className="ill-stroke"><path d="M62 62 L80 82 L98 62" /><path d="M80 82 V104" /></g>
          <circle className="ill-dot ill-float" cx="130" cy="44" r="5" /><circle className="ill-dot2 ill-float2" cx="30" cy="108" r="4" />
        </svg>
      );
  }
}

/** Illustrated empty state with a title, one line of help and an optional action. */
export function EmptyState({ kind = "generic", title, children, action }: { kind?: ArtKind; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <Illustration kind={kind} />
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
