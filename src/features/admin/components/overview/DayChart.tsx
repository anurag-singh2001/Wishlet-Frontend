"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui";
import { indexAt, isCounted, periodPhrase } from "../../lib/chart";
import { longDay, shortDay } from "../../lib/dates";
import { formatCount, plural } from "../../lib/numbers";
import type { OverviewReport } from "../../report-types";
import { useRoving } from "../charts/use-roving";

type Series = "visitors" | "wishes";

interface DayChartProps {
  days: OverviewReport["perDay"];
  totals: Record<Series, number>;
  countingSince: string | null;
}

const STRIPES =
  "repeating-linear-gradient(135deg, var(--color-hairline) 0 3px, transparent 3px 7px)";

const NOUNS: Record<Series, [string, string]> = {
  visitors: ["visitor", "visitors"],
  wishes: ["wish", "wishes"],
};

/** One series at a time, so there is never a second scale. */
export function DayChart({ days, totals, countingSince }: DayChartProps): React.ReactElement {
  const [series, setSeries] = useState<Series>("visitors");
  const { active, setActive, item } = useRoving(days.length, 0, days.length - 1);
  const max = Math.max(1, ...days.map((d) => d[series]));
  const say = (n: number): string => plural(n, ...NOUNS[series]);
  const period = periodPhrase(
    days.map((d) => d.date),
    countingSince,
  );
  const summary = `${say(totals[series])} ${period}`;
  const read = (d: DayChartProps["days"][number]): string =>
    `${longDay(d.date)}: ${isCounted(d.date, countingSince) ? say(d[series]) : "Not counted"}`;
  const partly = days.some((d) => !isCounted(d.date, countingSince));
  const picked = active === null ? null : days[active];

  const point = (e: React.PointerEvent<HTMLDivElement>): void => {
    const box = e.currentTarget.getBoundingClientRect();
    setActive(indexAt(e.clientX - box.left, box.width, days.length));
  };

  return (
    <Card as="section" className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[18px] font-extrabold text-ink">Day by day</h2>
          <p className="text-sm text-muted">{summary}</p>
        </div>
        <div role="group" aria-label="What the chart shows" className="flex gap-1.5">
          {(["visitors", "wishes"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === series}
              onClick={() => setSeries(s)}
              className="min-h-11 rounded-control border border-hairline px-3.5 text-sm font-bold capitalize text-ink aria-pressed:bg-brand-soft aria-pressed:text-brand-deep"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 min-h-5 text-[13px] font-semibold text-muted">
        {picked
          ? read(picked)
          : `Busiest day: ${formatCount(Math.max(0, ...days.map((d) => d[series])))}`}
      </p>
      <div
        role="group"
        aria-label={`${summary}. Use the arrow keys to read each day.`}
        onPointerDown={point}
        onPointerMove={point}
        className="mt-2 flex h-52 items-end border-b border-hairline"
      >
        {days.map((d, i) => (
          <button
            key={d.date}
            type="button"
            {...item(i)}
            aria-label={read(d)}
            style={{ backgroundImage: isCounted(d.date, countingSince) ? undefined : STRIPES }}
            className="flex h-full min-w-0 flex-1 items-end justify-center focus-visible:bg-brand-soft focus-visible:outline-2 focus-visible:outline-ink"
          >
            <span
              className={`block w-[85%] rounded-t ${i === active ? "bg-ink" : "bg-brand"}`}
              style={{ height: `${d[series] ? Math.max(2, (d[series] / max) * 100) : 0}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[13px] text-muted">
        <span>{days[0] && shortDay(days[0].date)}</span>
        <span>{days.length > 1 && shortDay(days[days.length - 1].date)}</span>
      </div>
      {partly && <p className="mt-1 text-[13px] text-muted">Striped days were not counted.</p>}
    </Card>
  );
}
