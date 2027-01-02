import React from "react";
import { deviceRows, placeRows } from "../../lib/audience";
import { formatCount, fraction, shareText } from "../../lib/numbers";
import type { SourcesReport } from "../../report-types";
import { BarList } from "../charts/BarList";
import { Panel } from "../shell/Panel";

export function Audience({ data }: { data: SourcesReport }): React.ReactElement {
  const devices = deviceRows(data.devices);
  const total = devices.reduce((sum, d) => sum + d.value, 0);
  const wish = data.sources.find((s) => s.source === "wish");

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Places" note="Visitors. State for India; everywhere else is one line.">
        <BarList rows={placeRows(data.places)} />
      </Panel>
      <Panel title="Phone or computer" note="Use this to choose which screens to check first.">
        <BarList
          rows={devices.map((d) => ({
            ...d,
            text: shareText(d.value, total),
            fill: fraction(d.value, total),
          }))}
        />
        <div className="mt-6 border-t border-hairline pt-5">
          <h3 className="font-display text-[18px] font-extrabold text-ink">
            When a wish brings a new wish
          </h3>
          <p className="mt-2 text-[15px] text-ink">
            {wish
              ? `Visitors who came by opening a wish: ${formatCount(wish.visitors)}. Then started their own: ${formatCount(wish.started)}. Finished it: ${formatCount(wish.made)}.`
              : "No one came by opening a wish in these days."}
          </p>
        </div>
      </Panel>
    </div>
  );
}
