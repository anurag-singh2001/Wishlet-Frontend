"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { homeHref } from "@/features/auth/session-state";
import { useAuth } from "@/features/auth/use-auth";
import { useRange } from "../../hooks/use-range";
import { GuardedLink } from "./GuardedLink";
import { MANAGE_ITEMS } from "./nav-items";
import { RangeControl } from "./RangeControl";

interface PageHeaderProps {
  title: string;
  /** Shown on wide screens. */
  subtitle?: string;
  withRange?: boolean;
}

/** On phones the three "Manage" pages share one title and a row of tabs. */
export function PageHeader({ title, subtitle, withRange }: PageHeaderProps): React.ReactElement {
  const pathname = usePathname();
  const { href } = useRange();
  const home = homeHref(useAuth().native);
  const managing = MANAGE_ITEMS.some((m) => m.path === pathname);

  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[26px] font-extrabold text-ink min-[900px]:text-[32px]">
            {managing ? (
              <>
                <span className="min-[900px]:hidden">Manage</span>
                <span className="hidden min-[900px]:inline">{title}</span>
              </>
            ) : (
              title
            )}
          </h1>
          {subtitle && (
            <p className="mt-1 hidden text-[15px] text-muted min-[900px]:block">{subtitle}</p>
          )}
        </div>
        <GuardedLink
          href={home}
          className="inline-flex min-h-11 min-w-11 items-center justify-end text-sm font-bold text-brand underline min-[900px]:hidden"
        >
          Close
        </GuardedLink>
        {withRange && (
          <div className="flex w-full min-[900px]:w-auto">
            <RangeControl />
          </div>
        )}
      </div>
      {managing && (
        <nav
          aria-label="Manage"
          className="flex gap-1 rounded-control border border-hairline bg-surface p-1 min-[900px]:hidden"
        >
          {MANAGE_ITEMS.map((m) => (
            <GuardedLink
              key={m.path}
              href={href(m.path)}
              aria-current={pathname === m.path ? "page" : undefined}
              className="flex min-h-11 flex-1 items-center justify-center rounded-[10px] text-sm font-bold text-ink aria-[current=page]:bg-brand aria-[current=page]:text-white"
            >
              {m.short}
            </GuardedLink>
          ))}
        </nav>
      )}
    </header>
  );
}
