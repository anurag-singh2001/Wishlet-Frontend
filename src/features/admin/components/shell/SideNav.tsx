"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui";
import { homeHref } from "@/features/auth/session-state";
import { useAuth } from "@/features/auth/use-auth";
import { useRange } from "../../hooks/use-range";
import { GuardedLink } from "./GuardedLink";
import { SIDE_ITEMS } from "./nav-items";

/** The menu on wide screens (900 px and up). */
export function SideNav(): React.ReactElement {
  const pathname = usePathname();
  const { href } = useRange();
  const home = homeHref(useAuth().native);
  return (
    <nav
      aria-label="Admin"
      className="hidden w-[258px] flex-none flex-col gap-1 border-r border-hairline bg-surface px-3.5 py-5 min-[900px]:flex"
    >
      <div className="px-2.5 pb-5">
        <Logo size={30} className="font-display text-[20px] font-extrabold" />
      </div>
      {SIDE_ITEMS.map(({ path, label, icon: Icon }) => (
        <GuardedLink
          key={path}
          href={href(path)}
          aria-current={pathname === path ? "page" : undefined}
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-ink aria-[current=page]:bg-brand-soft aria-[current=page]:font-extrabold aria-[current=page]:text-brand-deep"
        >
          <Icon size={20} aria-hidden="true" className="flex-none" />
          {label}
        </GuardedLink>
      ))}
      <GuardedLink
        href={home}
        className="mt-3 inline-flex min-h-11 items-center px-3 text-sm font-bold text-brand underline"
      >
        Open the site
      </GuardedLink>
    </nav>
  );
}
