"use client";

import React from "react";
import Link from "next/link";
import { Card, Skeleton } from "@/components/ui";
import { homeHref } from "@/features/auth/session-state";
import { useAuth } from "@/features/auth/use-auth";
import { useAdminConfig } from "../../hooks/use-admin";
import { adminColors } from "../../lib/admin-theme";
import { BottomNav } from "./BottomNav";
import { SideNav } from "./SideNav";
import { UnsavedProvider } from "./unsaved";

// `--admin-bar` is the room the fixed bottom bar takes; pages keep clear of it.
const SHELL =
  "safe-top flex min-h-dvh bg-ground text-ink " +
  "[--admin-bar:calc(73px+var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] " +
  "min-[900px]:[--admin-bar:0px]";

/** The admin check, done once for every admin page, then the menus around it. */
export function AdminShell({ children }: { children: React.ReactNode }): React.ReactElement {
  const { data, error } = useAdminConfig();
  const home = homeHref(useAuth().native);

  if (!data && error) {
    const forbidden = error.message === "FORBIDDEN";
    return (
      <main className="safe-top safe-bottom min-h-dvh bg-ground px-5">
        <Card role="alert" className="mx-auto mt-10 max-w-md text-center">
          <h1 className="font-display text-[22px] font-extrabold text-ink">
            {forbidden ? "Not authorized" : "Couldn't load admin"}
          </h1>
          <p className="mt-2 text-muted">
            {forbidden ? "This account is not an admin." : "Please try again in a moment."}
          </p>
          <Link
            href={home}
            className="mt-2 inline-flex min-h-11 items-center font-bold text-brand underline"
          >
            Back to home
          </Link>
        </Card>
      </main>
    );
  }
  if (!data) return <Skeleton className="m-5 h-96 motion-reduce:animate-none" />;

  return (
    <div className={SHELL} style={adminColors(data.branding)}>
      <UnsavedProvider>
        <SideNav />
        <main className="min-w-0 flex-1 px-4 pb-[calc(var(--admin-bar)+24px)] pt-5 min-[900px]:px-8 min-[900px]:pt-8">
          <div className="mx-auto flex max-w-[998px] flex-col gap-4">{children}</div>
        </main>
        <BottomNav />
      </UnsavedProvider>
    </div>
  );
}
