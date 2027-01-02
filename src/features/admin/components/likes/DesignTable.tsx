"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui";
import { occasionLabel, templateName } from "@/features/builder/lib/occasions";
import { formatCount, fraction, NONE_YET, percent, shareText, TOO_FEW } from "../../lib/numbers";
import type { DesignRow } from "../../report-types";
import { Meter } from "../charts/BarList";
import { Panel } from "../shell/Panel";
import { ShareCell } from "../sources/ShareCell";
import { CELL, HEAD, TABLE } from "../sources/table";

const PHONE_ROWS = 6;
const name = (d: DesignRow): string => templateName(d.templateId) || d.templateId;

/** Keeps the counts and the reason on their own lines, so the column is never squeezed. */
function ReactedCell({ count, total }: { count: number; total: number }): React.ReactElement {
  const value = percent(count, total);
  if (value !== null || total === 0) return <>{value ?? NONE_YET}</>;
  return (
    <span className="whitespace-nowrap">
      {formatCount(count)} of {formatCount(total)}
      <span className="block text-[13px] text-muted">{TOO_FEW}</span>
    </span>
  );
}

export function DesignTable({ designs }: { designs: DesignRow[] }): React.ReactElement {
  const [all, setAll] = useState(false);
  return (
    <Panel
      title="Designs, side by side"
      note="Finished: of the visits that picked it, how many made the wish. Reacted: of the wishes that were opened, how many got a reaction."
    >
      <ul className="flex flex-col divide-y divide-hairline min-[1100px]:hidden">
        {designs.slice(0, all ? designs.length : PHONE_ROWS).map((d) => {
          const done = fraction(d.finished, d.chosen);
          return (
            <li key={d.templateId} className="flex flex-col gap-1.5 py-3 first:pt-0">
              <div className="flex items-baseline justify-between gap-3 text-[15px] font-bold">
                <span className="min-w-0">{name(d)}</span>
                {done !== null && <span>{shareText(d.finished, d.chosen)}</span>}
              </div>
              {done !== null && <Meter fill={done} />}
              <p className="text-[13px] text-muted">
                {formatCount(d.chosen)} picked, {formatCount(d.made)} made
                {done === null &&
                  d.chosen > 0 &&
                  `, ${formatCount(d.finished)} finished. Too few to compare`}
                . Reacted: {shareText(d.reacted, d.opened)}
              </p>
            </li>
          );
        })}
      </ul>
      {!all && designs.length > PHONE_ROWS && (
        <div className="min-[1100px]:hidden">
          <Button variant="secondary" fullWidth onClick={() => setAll(true)}>
            Show all {designs.length}
          </Button>
        </div>
      )}
      <div className="hidden overflow-x-auto min-[1100px]:block">
        <table className={TABLE}>
          <thead>
            <tr>
              <th className={`${HEAD} text-left`}>Design</th>
              <th className={`${HEAD} text-left`}>Occasion</th>
              <th className={`${HEAD} text-right`}>Picked</th>
              <th className={`${HEAD} text-right`}>Made</th>
              <th className={`${HEAD} text-right`}>Finished</th>
              <th className={`${HEAD} text-right`}>Reacted</th>
            </tr>
          </thead>
          <tbody>
            {designs.map((d) => (
              <tr key={d.templateId}>
                <th scope="row" className={`${CELL} text-left font-bold`}>
                  {name(d)}
                </th>
                <td className={CELL}>{occasionLabel(d.occasion) || d.occasion}</td>
                <td className={`${CELL} text-right`}>{formatCount(d.chosen)}</td>
                <td className={`${CELL} text-right`}>{formatCount(d.made)}</td>
                <td className={`${CELL} text-right`}>
                  <ShareCell count={d.finished} total={d.chosen} />
                </td>
                <td className={`${CELL} text-right`}>
                  <ReactedCell count={d.reacted} total={d.opened} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
