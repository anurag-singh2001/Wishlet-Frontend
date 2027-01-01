"use client";

import React from "react";
import Link from "next/link";
import { ChartNoAxesColumn, ChevronRight } from "lucide-react";
import { showsAdminLink } from "@/features/auth/session-state";
import { useAuth } from "@/features/auth/use-auth";

/** App home row to the admin; renders nothing (and takes no gap) for everyone else. */
export function AppAdminRow(): React.ReactElement | null {
  const { user } = useAuth();
  if (!showsAdminLink(user)) return null;
  return (
    <Link
      href="/admin"
      className="flex min-h-[60px] items-center gap-3 rounded-2xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <ChartNoAxesColumn size={22} aria-hidden="true" className="flex-none" />
      <span className="min-w-0 flex-1">
        <strong className="block text-base">Admin</strong>
        <span className="text-[13.5px]">Visitors, wishes and festivals</span>
      </span>
      <ChevronRight size={18} aria-hidden="true" className="flex-none" />
    </Link>
  );
}
