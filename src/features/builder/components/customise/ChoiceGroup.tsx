import React from "react";

export interface Choice<T extends string> {
  id: T;
  label: string;
  hint?: string;
  /** Small drawing above (or, in rows, beside) the label. */
  art?: React.ReactNode;
}

interface ChoiceGroupProps<T extends string> {
  label: string;
  /** Show the label as a heading; otherwise it is only for screen readers. */
  heading?: boolean;
  choices: Choice<T>[];
  value: T | null;
  onChange: (id: T) => void;
  columns: string;
  /** Art and text side by side, for choices with a hint. */
  row?: boolean;
}

/** One set of look choices. */
export function ChoiceGroup<T extends string>({
  label,
  heading = false,
  choices,
  value,
  onChange,
  columns,
  row = false,
}: ChoiceGroupProps<T>): React.ReactElement {
  return (
    <section className="flex flex-col gap-2.5">
      {heading && <h2 className="text-sm font-bold text-ink">{label}</h2>}
      <div role="radiogroup" aria-label={label} className={`grid gap-2.5 ${columns}`}>
        {choices.map((c) => {
          const selected = c.id === value;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(c.id)}
              className={`flex min-h-12 rounded-2xl p-3 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                row ? "items-center gap-3.5 text-left" : "flex-col items-center gap-2 text-center"
              } ${selected ? "bg-brand-soft ring-2 ring-brand" : "bg-surface ring-1 ring-hairline"}`}
            >
              {c.art}
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-bold">{c.label}</span>
                {c.hint && <span className="text-[13px] text-muted">{c.hint}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
