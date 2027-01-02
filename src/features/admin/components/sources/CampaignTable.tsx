import React from "react";
import { sourceLabel } from "../../lib/labels";
import { formatCount, percent, TOO_FEW } from "../../lib/numbers";
import type { CampaignRow } from "../../report-types";
import { RateList } from "./RateList";
import { CELL, HEAD, TABLE } from "./table";

const name = (c: CampaignRow): string => `${c.campaign}, ${sourceLabel(c.source)}`;
const key = (c: CampaignRow): string => `${c.campaign}|${c.source}`;

/** Filled by visits that used a tracked link; nothing about a link is saved. */
export function CampaignTable({ rows }: { rows: CampaignRow[] }): React.ReactElement {
  if (rows.length === 0) {
    return <p className="text-sm text-muted">No visits from tracked links in these days.</p>;
  }
  return (
    <>
      <RateList rows={rows.map((c) => ({ ...c, key: key(c), label: name(c) }))} />
      <div className="hidden overflow-x-auto min-[1100px]:block">
        <table className={TABLE}>
          <thead>
            <tr>
              <th className={`${HEAD} text-left`}>Link</th>
              <th className={`${HEAD} text-right`}>Visitors</th>
              <th className={`${HEAD} text-right`}>Made a wish</th>
              <th className={`${HEAD} text-right`}>Made one</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={key(c)}>
                <th scope="row" className={`${CELL} break-words text-left font-bold`}>
                  {name(c)}
                </th>
                <td className={`${CELL} text-right`}>{formatCount(c.visitors)}</td>
                <td className={`${CELL} text-right`}>{formatCount(c.made)}</td>
                <td className={`${CELL} text-right`}>{percent(c.made, c.visitors) ?? TOO_FEW}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
