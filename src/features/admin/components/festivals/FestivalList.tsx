import React from "react";
import { Button } from "@/components/ui";
import { dateOnly } from "../../lib/catalog";
import { shortDay } from "../../lib/dates";
import { resultView, type ReportLoad, type ResultView } from "../../lib/festival-results";
import type { FestivalResult } from "../../report-types";
import type { CatalogOccasion } from "../../types";
import { Panel } from "../shell/Panel";
import { CELL, HEAD, TABLE } from "../sources/table";
import { StatusPill } from "../StatusPill";

interface FestivalListProps {
  festivals: CatalogOccasion[];
  results: FestivalResult[];
  selected: string;
  load: ReportLoad;
  onSelect: (id: string) => void;
}

function span(o: CatalogOccasion): string {
  const [start, end] = [dateOnly(o.startsAt), dateOnly(o.endsAt)];
  return start && end ? `${shortDay(start)} to ${shortDay(end)}` : "No dates";
}

function summary(view: ResultView): string {
  if (view.message !== null) return view.message;
  const { wishes, finished, reacted } = view.text;
  if (wishes === "No data") return view.note ?? "";
  return `Wishes: ${wishes}. Finished: ${finished}. Reacted: ${reacted}.`;
}

/** Every festival with its results; "Edit" puts one in the card above. */
export function FestivalList(props: FestivalListProps): React.ReactElement {
  const { festivals, results, selected, load, onSelect } = props;
  const view = (o: CatalogOccasion): ResultView =>
    resultView(
      results.find((r) => r.id === o.id),
      o,
      load,
    );
  const edit = (o: CatalogOccasion): React.ReactElement => (
    <Button
      size="sm"
      variant="secondary"
      aria-pressed={o.id === selected}
      aria-label={`Edit ${o.label}`}
      onClick={() => {
        onSelect(o.id);
        window.scrollTo({ top: 0 });
      }}
    >
      {o.id === selected ? "Editing" : "Edit"}
    </Button>
  );

  return (
    <Panel title="All festivals">
      <ul className="flex flex-col divide-y divide-hairline md:hidden">
        {festivals.map((o) => {
          const result = view(o);
          return (
            <li key={o.id} className="flex flex-col gap-2 py-3 first:pt-0">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[15px]">{o.label}</strong>
                <StatusPill status={o.status} />
              </div>
              <p className="text-[13px] text-muted">
                {span(o)}. {summary(result)}
              </p>
              {edit(o)}
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className={TABLE}>
          <thead>
            <tr>
              {["Festival", "Dates", "State"].map((h) => (
                <th key={h} className={`${HEAD} text-left`}>
                  {h}
                </th>
              ))}
              {["Wishes", "Finished", "Reacted"].map((h) => (
                <th key={h} className={`${HEAD} text-right`}>
                  {h}
                </th>
              ))}
              <th className={HEAD}>
                <span className="sr-only">Edit</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {festivals.map((o) => {
              const result = view(o);
              return (
                <tr key={o.id}>
                  <th scope="row" className={`${CELL} text-left font-bold`}>
                    {o.label}
                  </th>
                  <td className={CELL}>{span(o)}</td>
                  <td className={CELL}>
                    <StatusPill status={o.status} />
                  </td>
                  {result.message === null ? (
                    [result.text.wishes, result.text.finished, result.text.reacted].map((v, i) => (
                      <td key={i} className={`${CELL} text-right`}>
                        {v}
                      </td>
                    ))
                  ) : (
                    <td colSpan={3} className={`${CELL} text-muted`}>
                      {result.message}
                    </td>
                  )}
                  <td className={`${CELL} text-right`}>{edit(o)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
