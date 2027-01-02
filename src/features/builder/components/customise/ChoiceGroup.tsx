import React, { useId } from "react";

export interface Choice<T extends string> {
  id: T;
  label: string;
  /** Small drawing above the label. */
  art?: React.ReactNode;
}

interface ChoiceGroupProps<T extends string> {
  label: string;
  choices: readonly Choice<T>[];
  value: T | null;
  onChange: (id: T) => void;
  /** Grid classes for tiles; left out, the choices are pills. */
  columns?: string;
}

const FOCUS =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand";

function look(tile: boolean, selected: boolean): string {
  if (tile) {
    // One ring colour at a time: with both classes the stylesheet's order would pick.
    const ring = selected ? "bg-brand-soft ring-2 ring-brand" : "bg-surface ring-1 ring-hairline";
    return `min-h-12 w-full flex-col justify-center gap-1.5 rounded-2xl px-1 py-2 text-center text-[13px] text-ink ring-inset ${ring}`;
  }
  const fill = selected ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-hairline";
  return `min-h-11 min-w-11 justify-center rounded-full px-4 text-sm ${fill}`;
}

/** One set of choices, as real radio buttons: the arrow keys move between them. */
export function ChoiceGroup<T extends string>({
  label,
  choices,
  value,
  onChange,
  columns,
}: ChoiceGroupProps<T>): React.ReactElement {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-bold text-ink">{label}</legend>
      <div className={columns ? `grid gap-2 ${columns}` : "flex flex-wrap gap-2"}>
        {choices.map((c) => (
          <label
            key={c.id}
            className={`relative flex min-w-0 cursor-pointer items-center font-bold ${FOCUS} ${look(Boolean(columns), c.id === value)}`}
          >
            <input
              type="radio"
              name={name}
              value={c.id}
              checked={c.id === value}
              onChange={() => onChange(c.id)}
              className="sr-only"
            />
            {c.art}
            <span className="max-w-full break-words">{c.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
