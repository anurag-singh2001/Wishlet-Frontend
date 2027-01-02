"use client";

import React, { useState } from "react";
import { Button, Sheet } from "@/components/ui";
import { useRange } from "../../hooks/use-range";
import type { RangeKey } from "../../lib/range";

/** A row of choices on wide screens; one button that opens a sheet on phones. */
export function RangeControl(): React.ReactElement {
  const { range, festival, setRange } = useRange();
  const [open, setOpen] = useState(false);
  const options: { key: RangeKey; label: string; full: string }[] = [
    { key: "7", label: "7 days", full: "7 days" },
    { key: "30", label: "30 days", full: "30 days" },
    { key: "90", label: "90 days", full: "90 days" },
  ];
  if (festival) options.push({ key: "festival", label: "Festival", full: festival.label });

  return (
    <>
      <div
        role="group"
        aria-label="Days shown"
        className="hidden gap-1 rounded-control border border-hairline bg-surface p-1 min-[900px]:flex"
      >
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            aria-pressed={o.key === range.key}
            onClick={() => setRange(o.key)}
            className="min-h-11 rounded-[10px] px-4 text-sm font-bold text-ink aria-pressed:bg-brand aria-pressed:text-white"
          >
            {o.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Days shown: ${range.label}. Change`}
        onClick={() => setOpen(true)}
        className="ml-auto min-h-11 rounded-control border border-hairline bg-surface px-4 text-sm font-bold text-ink min-[900px]:hidden"
      >
        {range.label}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Days shown">
        <div className="flex flex-col gap-2">
          {options.map((o) => (
            <Button
              key={o.key}
              variant={o.key === range.key ? "primary" : "secondary"}
              fullWidth
              aria-pressed={o.key === range.key}
              onClick={() => {
                setRange(o.key);
                setOpen(false);
              }}
            >
              {o.full}
            </Button>
          ))}
        </div>
      </Sheet>
    </>
  );
}
