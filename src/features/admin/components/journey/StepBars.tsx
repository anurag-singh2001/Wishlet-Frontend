import React from "react";
import { stepRows } from "../../lib/journey";
import { formatCount } from "../../lib/numbers";
import type { JourneyReport } from "../../report-types";
import { Panel } from "../shell/Panel";

export function StepBars({ steps }: { steps: JourneyReport["steps"] }): React.ReactElement {
  const rows = stepRows(steps);
  const max = Math.max(1, ...rows.map((r) => r.visits));
  return (
    <Panel title="From Create a wish to the wish being opened" note="All numbers are visits.">
      <ol className="flex flex-col gap-4 min-[1100px]:gap-2.5">
        {rows.map((r) => (
          <li
            key={r.step}
            className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 min-[1100px]:grid-cols-[15rem_1fr_17rem]"
          >
            <span className="text-[15px] font-bold text-ink">{r.label}</span>
            <span className="col-span-2 row-start-2 flex min-w-0 items-center gap-3 min-[1100px]:col-span-1 min-[1100px]:row-start-auto">
              <span aria-hidden="true" className="min-w-0 flex-1">
                <span
                  className="block h-8 rounded-r-lg bg-brand"
                  style={{ width: `${(r.visits / max) * 100}%` }}
                />
              </span>
              <strong className="hidden w-16 text-[15px] min-[1100px]:block">
                {formatCount(r.visits)}
              </strong>
            </span>
            <strong className="col-start-2 row-start-1 text-right text-[15px] min-[1100px]:hidden">
              {formatCount(r.visits)}
            </strong>
            <span
              className={`col-span-2 text-sm min-[1100px]:col-span-1 ${r.worst ? "font-extrabold text-danger" : "text-muted"}`}
            >
              {r.note}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
