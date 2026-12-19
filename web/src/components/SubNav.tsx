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
    const idList = ids.split(",");
    // Current section = the last one whose top has passed the line just under the app bar; at the very
    // bottom of the page it is the last section (a short one could never reach that line); at the very top
    // it is the first. Sections often mount after the nav (they wait for data), so look them up each time.
    const pick = () => {
      const els = idList.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
      if (!els.length) return;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = els[0];
      if (atBottom && window.scrollY > 0) current = els[els.length - 1];
      else for (const el of els) if (el.getBoundingClientRect().top <= 140) current = el;
      setActive(current.id);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    const mo = new MutationObserver(pick);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
      mo.disconnect();
    };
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
