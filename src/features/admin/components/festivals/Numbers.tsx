import React from "react";
import type { ResultView } from "../../lib/festival-results";

export function Numbers({ view }: { view: ResultView }): React.ReactElement {
  if (view.message !== null) {
    return (
      <p role="status" className="border-t border-hairline pt-4 text-sm text-muted">
        {view.message}
      </p>
    );
  }
  const numbers = [
    ["Wishes made", view.text.wishes],
    ["Picked it and finished", view.text.finished],
    ["Opened and reacted", view.text.reacted],
    ["Busiest time", view.text.busiest],
  ];
  return (
    <>
      <dl className="grid grid-cols-2 gap-3 border-t border-hairline pt-4 min-[1100px]:grid-cols-4">
        {numbers.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-display text-[22px] font-extrabold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      {view.note && <p className="text-[13px] text-muted">{view.note}</p>}
    </>
  );
}
