import React from "react";
import { formatCount } from "../../lib/numbers";

export interface BarRow {
  label: string;
  value: number;
  /** Shown instead of the count. */
  text?: string;
  /** 0 to 1 bar length; by default the value against the largest one. */
  fill?: number | null;
}

export function Meter({ fill }: { fill: number }): React.ReactElement {
  return (
    <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-brand-soft">
      <span
        className="block h-full rounded-full bg-brand"
        style={{ width: `${Math.min(1, Math.max(0, fill)) * 100}%` }}
      />
    </span>
  );
}

/** Horizontal bars with the exact number written beside each. */
export function BarList({ rows }: { rows: BarRow[] }): React.ReactElement {
  if (rows.length === 0) return <p className="text-sm text-muted">Nothing to show yet.</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((row) => (
        <li key={row.label} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm text-ink">
            <span className="min-w-0 break-words">{row.label}</span>
            <span className="text-right font-bold">{row.text ?? formatCount(row.value)}</span>
          </div>
          {row.fill !== null && <Meter fill={row.fill ?? row.value / max} />}
        </li>
      ))}
    </ul>
  );
}
