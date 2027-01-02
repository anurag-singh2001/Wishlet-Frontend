"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useRange } from "../../hooks/use-range";
import { GuardedLink } from "./GuardedLink";
import { BAR_ITEMS, MANAGE_ITEMS } from "./nav-items";

/** The fixed bar below 900 px. */
export function BottomNav(): React.ReactElement {
  const pathname = usePathname();
  const { href } = useRange();
  const managing = MANAGE_ITEMS.some((m) => m.path === pathname);
  return (
    <nav
      aria-label="Admin"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-surface min-[900px]:hidden"
    >
      <ul className="mx-auto flex max-w-xl gap-1 p-2">
        {BAR_ITEMS.map(({ path, short, icon: Icon }) => {
          const current = short === "Manage" ? managing : pathname === path;
          return (
            <li key={short} className="min-w-0 flex-1">
              <GuardedLink
                href={href(path)}
                aria-current={current ? "page" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold text-ink aria-[current=page]:bg-brand-soft aria-[current=page]:font-extrabold aria-[current=page]:text-brand-deep"
              >
                <Icon size={20} aria-hidden="true" />
                {short}
              </GuardedLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
