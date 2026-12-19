// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useEffect, useState } from "react";
import { Icon, type IconName } from "./icons";

export type SubNavItem = { id: string; label: string; icon: IconName };

/** In-page section list with scroll-spy: the section nearest the top of the viewport is highlighted. */
export default function SubNav({ items, label }: { items: SubNavItem[]; label: string }) {
  const ids = items.map((i) => i.id).join(",");
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const els = ids.split(",").map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id));
        const first = els.find((el) => visible.has(el.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-90px 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);

  return (
    <nav className="pl-subnav" aria-label={label}>
      {items.map((it) => (
        <a
          key={it.id}
          href={`#${it.id}`}
          className={active === it.id ? "active" : undefined}
          aria-current={active === it.id ? "location" : undefined}
          onClick={() => setActive(it.id)}
        >
          <Icon name={it.icon} size={16} />
          {it.label}
        </a>
      ))}
    </nav>
  );
}
