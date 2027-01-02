import React from "react";
import { PROBLEM_LABELS } from "../../lib/labels";
import { formatCount, plural } from "../../lib/numbers";
import type { JourneyReport } from "../../report-types";
import { Panel } from "../shell/Panel";
import { CELL, HEAD, TABLE } from "../sources/table";

export function Problems({ rows }: { rows: JourneyReport["problems"] }): React.ReactElement {
  return (
    <Panel title="Things that went wrong" note="Errors seen in this period.">
      <ul className="flex flex-col divide-y divide-hairline md:hidden">
        {rows.map((p) => (
          <li key={p.kind} className="py-3 first:pt-0">
            <div className="flex justify-between gap-3 text-[15px] font-bold">
              <span>{PROBLEM_LABELS[p.kind]}</span>
              <span className="whitespace-nowrap">{plural(p.times, "time")}</span>
            </div>
            <p className="text-[13px] text-muted">{plural(p.people, "visitor")}</p>
          </li>
        ))}
      </ul>
      <table className={`${TABLE} hidden md:table`}>
        <thead>
          <tr>
            <th className={`${HEAD} text-left`}>Problem</th>
            <th className={`${HEAD} text-right`}>Times</th>
            <th className={`${HEAD} text-right`}>Visitors</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.kind}>
              <th scope="row" className={`${CELL} text-left font-bold`}>
                {PROBLEM_LABELS[p.kind]}
              </th>
              <td className={`${CELL} text-right`}>{formatCount(p.times)}</td>
              <td className={`${CELL} text-right`}>{formatCount(p.people)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
