import React from "react";
import { fraction, NONE_YET, percent, TOO_FEW } from "../../lib/numbers";
import { Meter } from "../charts/BarList";

/** A small bar with its percentage, or the honest "too few" in a table cell. */
export function ShareCell({ count, total }: { count: number; total: number }): React.ReactElement {
  const value = fraction(count, total);
  if (value === null) {
    const text = total > 0 ? TOO_FEW : NONE_YET;
    return <span className="whitespace-nowrap text-[13px] text-muted">{text}</span>;
  }
  return (
    <span className="inline-flex items-center justify-end gap-3">
      <span className="w-16">
        <Meter fill={value} />
      </span>
      <strong className="w-11 text-right">{percent(count, total)}</strong>
    </span>
  );
}
