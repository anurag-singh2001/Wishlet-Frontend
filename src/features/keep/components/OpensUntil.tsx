"use client";

import React, { useState } from "react";
import { Clock } from "lucide-react";
import { msLeft, SOON_MS, timeLeft, useNow } from "@/lib/expiry";
import { formatEnd } from "../lib/keep-for";
import { ChangeKeepSheet } from "./ChangeKeepSheet";

interface OpensUntilProps {
  slug: string;
  /** From the server. Old wishes without one never end, and show nothing. */
  expiresAt?: string | null;
  added?: { photo?: boolean; voice?: boolean };
  onChanged: (expiresAt: string) => void;
  onGone?: () => void;
  className?: string;
}

/** "Opens until Fri 8 Jan, 3:20 PM" with a "Change" link; amber under 3 hours. */
export function OpensUntil({
  slug,
  expiresAt,
  added,
  onChanged,
  onGone,
  className = "",
}: OpensUntilProps): React.ReactElement | null {
  const now = useNow();
  const [open, setOpen] = useState(false);
  const ms = now === null ? null : msLeft(expiresAt, now);
  if (!expiresAt || now === null || ms === null) return null;
  const soon = ms < SOON_MS;
  return (
    <>
      <div
        className={`flex flex-wrap items-center gap-x-1.5 text-[13px] font-bold ${
          soon ? "text-[#8A4B00]" : "text-[#4B4766]"
        } ${className}`}
      >
        <span className="flex min-w-0 items-start gap-1.5">
          <Clock size={15} className="mt-0.5 flex-none" aria-hidden="true" />
          <span>
            {ms <= 0 ? "Expired" : `Opens until ${formatEnd(new Date(expiresAt), "short")}`}
            {ms > 0 && soon && ` · ${timeLeft(expiresAt, now).label}`}
          </span>
        </span>
        {ms > 0 && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="min-h-11 min-w-11 px-1 font-bold text-brand underline focus-visible:outline-2 focus-visible:outline-brand"
          >
            Change
          </button>
        )}
      </div>
      {/* Outside the line, so the sheet does not take its text style. */}
      <ChangeKeepSheet
        open={open}
        slug={slug}
        current={expiresAt}
        added={added}
        onClose={() => setOpen(false)}
        onSaved={onChanged}
        onGone={onGone}
      />
    </>
  );
}
