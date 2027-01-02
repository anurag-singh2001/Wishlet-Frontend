import React from "react";
import { formatCount, fraction, shareText } from "../../lib/numbers";
import { Meter } from "../charts/BarList";

export interface RateRow {
  key: string;
  label: string;
  visitors: number;
  made: number;
}

/** The phone form of the source and link tables. */
export function RateList({ rows }: { rows: RateRow[] }): React.ReactElement {
  return (
    <ul className="flex flex-col divide-y divide-hairline min-[1100px]:hidden">
      {rows.map((r) => {
        const value = fraction(r.made, r.visitors);
        return (
          <li key={r.key} className="flex flex-col gap-1.5 py-3 first:pt-0">
            <div className="flex items-baseline justify-between gap-3 text-[15px] font-bold">
              <span className="min-w-0 break-words">{r.label}</span>
              {value !== null && <span>{shareText(r.made, r.visitors)}</span>}
            </div>
            {value !== null && <Meter fill={value} />}
            <p className="text-[13px] text-muted">
              {formatCount(r.visitors)} visited, {formatCount(r.made)} made a wish
              {value === null && ". Too few to compare"}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
