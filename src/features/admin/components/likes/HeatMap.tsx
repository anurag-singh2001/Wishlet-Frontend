"use client";

import React from "react";
import { heatLevel } from "../../lib/chart";
import { hourLabel } from "../../lib/dates";
import { plural } from "../../lib/numbers";
import { useRoving } from "../charts/use-roving";
import { Panel } from "../shell/Panel";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const GRID = "grid grid-cols-[2.5rem_repeat(8,minmax(0,1fr))] items-center gap-1";
const SHADES = [0, 22, 45, 68, 85, 100];

const shade = (level: number): string =>
  level === 0
    ? "var(--color-brand-soft)"
    : `color-mix(in srgb, var(--color-brand) ${SHADES[level]}%, var(--color-brand-soft))`;

/** Weekday by 3-hour block, India time. One tab stop; arrows move between the squares. */
export function HeatMap({ times }: { times: number[][] }): React.ReactElement {
  const values = times.flat();
  const max = Math.max(0, ...values);
  const { active, setActive, item } = useRoving(values.length, 8);
  const describe = (i: number): string => {
    const block = (i % 8) * 3;
    return `${DAYS[Math.floor(i / 8)]}, ${hourLabel(block)} to ${hourLabel((block + 3) % 24)}: ${plural(values[i], "wish", "wishes")}`;
  };

  return (
    <Panel title="When they make wishes" note="India time.">
      <p className="mb-2 min-h-10 text-[13px] font-semibold text-muted">
        {active === null ? "Point at or tap a square for the number." : describe(active)}
      </p>
      <div role="group" aria-label="Wishes by weekday and time. Use the arrow keys.">
        <div aria-hidden="true" className={`${GRID} mb-1 text-xs text-muted`}>
          <span />
          {[0, 6, 12, 18].map((h) => (
            <span key={h} className="col-span-2 whitespace-nowrap">
              {hourLabel(h)}
            </span>
          ))}
        </div>
        {times.map((row, day) => (
          <div key={DAYS[day]} className={`${GRID} mb-1`}>
            <span aria-hidden="true" className="text-xs text-muted">
              {DAYS[day]?.slice(0, 3)}
            </span>
            {row.map((value, block) => {
              const i = day * 8 + block;
              return (
                <button
                  key={block}
                  type="button"
                  {...item(i)}
                  onPointerEnter={() => setActive(i)}
                  aria-label={describe(i)}
                  className={`h-11 rounded-md min-[900px]:h-7 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink ${i === active ? "outline-2 outline-ink" : ""}`}
                  style={{ background: shade(heatLevel(value, max)) }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
        Fewer
        {SHADES.map((_, level) => (
          <span
            key={level}
            aria-hidden="true"
            className="h-2.5 w-4 rounded-sm"
            style={{ background: shade(level) }}
          />
        ))}
        More wishes
      </p>
    </Panel>
  );
}
