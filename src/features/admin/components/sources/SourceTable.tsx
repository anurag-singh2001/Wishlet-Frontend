import React from "react";
import { sourceLabel } from "../../lib/labels";
import { formatCount } from "../../lib/numbers";
import type { SourceRow } from "../../report-types";
import { Panel } from "../shell/Panel";
import { RateList } from "./RateList";
import { ShareCell } from "./ShareCell";
import { CELL, HEAD, TABLE } from "./table";

export function SourceTable({ sources }: { sources: SourceRow[] }): React.ReactElement {
  return (
    <Panel title="Every source, start to finish" note="All numbers are visitors.">
      <RateList
        rows={sources.map((s) => ({ ...s, key: s.source, label: sourceLabel(s.source) }))}
      />
      <div className="hidden overflow-x-auto min-[1100px]:block">
        <table className={TABLE}>
          <thead>
            <tr>
              <th className={`${HEAD} text-left`}>Source</th>
              <th className={`${HEAD} text-right`}>Visitors</th>
              <th className={`${HEAD} text-right`}>Started a wish</th>
              <th className={`${HEAD} text-right`}>Made a wish</th>
              <th className={`${HEAD} text-right`}>Visitors who made one</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.source}>
                <th scope="row" className={`${CELL} break-words text-left font-bold`}>
                  {sourceLabel(s.source)}
                </th>
                <td className={`${CELL} text-right`}>{formatCount(s.visitors)}</td>
                <td className={`${CELL} text-right`}>{formatCount(s.started)}</td>
                <td className={`${CELL} text-right`}>{formatCount(s.made)}</td>
                <td className={`${CELL} text-right`}>
                  <ShareCell count={s.made} total={s.visitors} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
