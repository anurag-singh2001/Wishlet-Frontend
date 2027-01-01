import React, { useId, useRef } from "react";
import { SceneCap } from "@/features/festivals/components/SceneCap";
import {
  dateLimits,
  KEEP_CHOICES,
  nextChoice,
  type KeepChoice,
  type KeepSelection,
} from "../lib/keep-for";

const LABELS: Record<KeepChoice, string> = {
  "1": "1 day",
  "7": "7 days",
  "30": "30 days",
  date: "Pick a date",
};

interface KeepChipsProps {
  /** `choice` is null until one is made. */
  value: { choice: KeepChoice | null; date: string };
  onChange: (value: KeepSelection) => void;
  /** Null until mounted: the date limits depend on the clock. */
  now: number | null;
}

/** "Keep this wish for": a radio group of chips, and the phone's date input for a picked day. */
export function KeepChips({ value, onChange, now }: KeepChipsProps): React.ReactElement {
  const id = useId();
  const group = useRef<HTMLDivElement>(null);
  const limits = now === null ? undefined : dateLimits(now);
  const choose = (choice: KeepChoice): void => onChange({ ...value, choice });
  // One chip is always reachable with Tab, chosen or not.
  const tabbable = value.choice ?? KEEP_CHOICES[0];

  const onKeyDown = (e: React.KeyboardEvent): void => {
    const focused = KEEP_CHOICES.find((c) => c === (e.target as HTMLElement).dataset.choice);
    const next = focused ? nextChoice(focused, e.key) : null;
    if (!next) return;
    e.preventDefault();
    choose(next);
    group.current?.querySelector<HTMLButtonElement>(`[data-choice="${next}"]`)?.focus();
  };

  return (
    <div className="flex flex-col gap-2">
      <strong id={`${id}-label`} className="text-sm text-ink">
        Keep this wish for
      </strong>
      <div
        ref={group}
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        onKeyDown={onKeyDown}
        className="flex flex-wrap gap-2"
      >
        {KEEP_CHOICES.map((choice) => {
          const selected = choice === value.choice;
          return (
            <button
              key={choice}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={choice === tabbable ? 0 : -1}
              data-choice={choice}
              data-autofocus={choice === tabbable || undefined}
              onClick={() => choose(choice)}
              className={`relative min-h-11 min-w-11 rounded-full border px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                selected
                  ? "border-brand bg-brand text-white"
                  : "border-hairline bg-surface text-ink"
              }`}
            >
              {selected && <SceneCap variant={1} height={14} snowOnly />}
              {LABELS[choice]}
            </button>
          );
        })}
      </div>
      {value.choice === "date" && (
        <label className="flex flex-col gap-1 text-[13px] font-bold text-ink">
          Last day it opens
          <input
            type="date"
            value={value.date}
            min={limits?.min}
            max={limits?.max}
            onChange={(e) => onChange({ choice: "date", date: e.target.value })}
            className="min-h-11 rounded-control border border-hairline bg-surface px-3 text-base font-normal text-ink focus-visible:outline-2 focus-visible:outline-brand"
          />
        </label>
      )}
    </div>
  );
}
