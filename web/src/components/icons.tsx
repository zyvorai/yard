// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import type { CSSProperties } from "react";

/**
 * One icon family for the whole console, drawn on a 24px grid in the spirit of SF Symbols:
 * a 1.6 monoline stroke with round caps and joins, and a soft tint on closed shapes
 * ("hierarchical" rendering) that gives depth without a second colour. Everything is
 * currentColor, so it follows the theme and the active/hover state of its parent.
 */

type Part = string | { d: string; tint?: boolean };

const t = (d: string): Part => ({ d, tint: true });

const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0 ${r} ${r} 0 1 0 ${-2 * r} 0Z`;

export const ICONS = {
  overview: [
    t("M5.5 4.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z"),
    "M14.5 4.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z",
    "M5.5 13.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z",
    t("M14.5 13.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z"),
  ],
  asset: [t("M12 3.3 19.5 7.5v9L12 20.7 4.5 16.5v-9L12 3.3Z"), "M4.8 7.7 12 11.8l7.2-4.1M12 11.8v8.6"],
  site: [
    t("M6 20.5V5.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v15"),
    "M14 10h3a1 1 0 0 1 1 1v9.5M3.5 20.5h17M9 8h2M9 12h2M9 16h2",
  ],
  location: [t("M12 20.7s6.2-5.3 6.2-10.4a6.2 6.2 0 1 0-12.4 0c0 5.1 6.2 10.4 6.2 10.4Z"), circle(12, 10.2, 2.2)],
  map: [t("M3.8 7 9 5.2l6 1.8 5.2-1.8v11.8L15 18.8 9 17l-5.2 1.8V7Z"), "M9 5.2V17M15 7v11.8"],
  telemetry: ["M3 12.5h3.2l2.3-6 3.5 11.5 2.7-8.5 1.5 3H21"],
  dashboard: [
    t("M5.5 4.5h13a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Z"),
    "M8.5 16v-3M12 16V9M15.5 16v-5.5",
  ],
  work: [
    t("M7.5 5.5h9a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Z"),
    "M9.7 5.5v-1a1 1 0 0 1 1-1h2.6a1 1 0 0 1 1 1v1M9.4 13.2l1.9 1.9 3.4-3.7",
  ],
  field: [t("M12 3.6 18.8 19.7 12 16.4 5.2 19.7 12 3.6Z")],
  incident: [
    t("M10.7 4.9a1.5 1.5 0 0 1 2.6 0l7.4 12.8a1.5 1.5 0 0 1-1.3 2.3H4.6a1.5 1.5 0 0 1-1.3-2.3l7.4-12.8Z"),
    "M12 9.6v4M12 16.8h.01",
  ],
  automation: [t("M13 3 5.6 13.4h5.4L10.2 21l8.2-10.7H13L13 3Z")],
  playbook: [
    t("M5.5 4.5h13a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Z"),
    "M8 9h8M8 12.5h8M8 16h4.5",
  ],
  cost: [
    t(circle(12, 12, 8.5)),
    "M14.6 9.6c-.4-.9-1.4-1.4-2.6-1.4-1.5 0-2.6.8-2.6 1.9 0 2.7 5.4 1.2 5.4 3.9 0 1.1-1.2 1.9-2.8 1.9-1.3 0-2.4-.6-2.8-1.6M12 6.9v1.3M12 15.9v1.3",
  ],
  integration: ["M9 3.5v4M15 3.5v4M12 16.3v4.2", t("M6.5 7.5h11v3.3a5.5 5.5 0 0 1-11 0V7.5Z")],
  admin: [t("M12 3.5 5 6.2v5.1c0 4.3 2.8 7.6 7 9.2 4.2-1.6 7-4.9 7-9.2V6.2l-7-2.7Z"), "M9.2 12l2 2 3.6-3.9"],
  diagnostic: [
    t("M5.5 5h13a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"),
    "M7.7 10l2.4 2-2.4 2M12.5 14.5h4",
  ],
  settings: [
    "M4 8h9M17 8h3M4 16h1M9 16h11",
    t(circle(15, 8, 2)),
    t(circle(7, 16, 2)),
  ],
  onboarding: ["M6 20.5v-16", t("M6 5h11.2l-2 3.5 2 3.5H6")],

  // asset kinds
  machine: [
    t(circle(12, 12, 6.2)),
    circle(12, 12, 2.4),
    "M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18",
  ],
  sensor: [t(circle(12, 12, 1.6)), "M8.6 8.6a4.8 4.8 0 0 0 0 6.8M15.4 8.6a4.8 4.8 0 0 1 0 6.8M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"],
  device: [
    t("M7.5 6.5h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"),
    "M10 3.5v3M14 3.5v3M10 17.5v3M14 17.5v3M3.5 10h3M3.5 14h3M17.5 10h3M17.5 14h3M10.3 10.3h3.4v3.4h-3.4Z",
  ],
  vehicle: [
    t("M3.5 7.5a1 1 0 0 1 1-1H13V16H3.5V7.5Z"),
    "M13 9.5h4.2l3.3 3.3V16H13",
    t(circle(7.5, 17.4, 1.8)),
    t(circle(16.5, 17.4, 1.8)),
  ],
  equipment: [
    t("M4.5 9h15a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1Z"),
    "M9 9V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3.5 13.5h17M11 13.5v2h2v-2",
  ],
  generic: [t("M12 3.8 20.2 12 12 20.2 3.8 12 12 3.8Z")],

  // actions and states
  edit: [t("M5 19l.8-3.8L16.4 4.6a1.7 1.7 0 0 1 2.4 0l.6.6a1.7 1.7 0 0 1 0 2.4L8.8 18.2 5 19Z"), "M14.6 6.4l3 3"],
  eye: [t("M2.8 12S6 6.5 12 6.5 21.2 12 21.2 12 18 17.5 12 17.5 2.8 12 2.8 12Z"), circle(12, 12, 2.6)],
  check: ["M5.5 12.5l4.2 4.2 8.8-9.4"],
  checkCircle: [t(circle(12, 12, 8.5)), "M8.4 12.3l2.5 2.5 4.8-5"],
  square: [t("M6.5 5.5h11a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1Z")],
  dot: [t(circle(12, 12, 4))],
  clock: [t(circle(12, 12, 8.5)), "M12 7.6V12l3 1.8"],
  key: [t(circle(15.5, 8.5, 3.6)), "M13 11 4.6 19.4M7.6 16.4l2.2 2.2"],
  appearance: [circle(12, 12, 8.5), { d: "M12 3.5a8.5 8.5 0 0 1 0 17Z", tint: true }],
  refresh: ["M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.8v3.6h-3.6"],
  plus: ["M12 5.5v13M5.5 12h13"],
  search: [circle(10.8, 10.8, 6.6), "M15.8 15.8 20.3 20.3"],
  signout: ["M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10M15.5 8l4 4-4 4M9.5 12h10"],
  download: ["M12 4v11M7.6 10.9 12 15.3l4.4-4.4M5 19.5h14"],
  chevron: ["M9.5 6l6 6-6 6"],
  bell: [t("M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 6.2 2 6.2h-15s2-1.2 2-6.2Z"), "M10 19.5a2.2 2.2 0 0 0 4 0"],
  shield: [t("M12 3.5 5 6.2v5.1c0 4.3 2.8 7.6 7 9.2 4.2-1.6 7-4.9 7-9.2V6.2l-7-2.7Z")],
  plug: ["M9 3.5v4M15 3.5v4M12 16.3v4.2", t("M6.5 7.5h11v3.3a5.5 5.5 0 0 1-11 0V7.5Z")],
  user: [t(circle(12, 8.5, 3.6)), "M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"],
  close: ["M6.5 6.5l11 11M17.5 6.5l-11 11"],
  arrowUp: ["M12 19V5.5M6.5 11 12 5.5l5.5 5.5"],
  arrowDown: ["M12 5v13.5M6.5 13 12 18.5l5.5-5.5"],
  home: [t("M5 10.5 12 4.5l7 6V19a1 1 0 0 1-1 1h-3.5v-5h-5v5H6a1 1 0 0 1-1-1v-8.5Z")],
} satisfies Record<string, Part[]>;

export type IconName = keyof typeof ICONS;

/** Map the asset `kind` strings the API uses to an icon. */
export function kindIcon(kind: string | undefined): IconName {
  const k = (kind || "").toLowerCase();
  if (k in ICONS) return k as IconName;
  if (k === "gateway" || k === "controller") return "device";
  if (k === "pump" || k === "motor") return "machine";
  return "generic";
}

type Props = {
  name: IconName;
  size?: number;
  /** Stroke width on the 24px grid. */
  weight?: number;
  /** Turn off the soft tint (e.g. very small sizes). */
  flat?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
};

export function Icon({ name, size = 18, weight = 1.6, flat, className, style, title }: Props) {
  const parts = ICONS[name] as readonly Part[];
  return (
    <svg
      className={`ic${className ? " " + className : ""}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={style}
    >
      {parts.map((p, i) => {
        const d = typeof p === "string" ? p : p.d;
        const tint = typeof p !== "string" && p.tint && !flat;
        return <path key={i} d={d} fill={tint ? "currentColor" : "none"} fillOpacity={tint ? 0.16 : undefined} />;
      })}
    </svg>
  );
}
