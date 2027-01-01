import React from "react";
import { Check, WandSparkles } from "lucide-react";
import { Badge, Field, Input } from "@/components/ui";
import { SceneCap } from "@/features/festivals/components/SceneCap";
import { OCCASION_NAME_MAX, type CustomTheme } from "@/features/templates/custom/theme";
import { applyQuickChoice, QUICK_CHOICES, quickChoiceId } from "../lib/custom-wish";

interface CustomOccasionCardProps {
  label: string;
  tint: string;
  badge: string | null;
  selected: boolean;
  theme: CustomTheme;
  error?: string;
  onSelect: () => void;
  onTheme: (theme: CustomTheme) => void;
}

/** "Make your own": opens in place to ask what is being celebrated. */
export function CustomOccasionCard({
  label,
  tint,
  badge,
  selected,
  theme,
  error,
  onSelect,
  onTheme,
}: CustomOccasionCardProps): React.ReactElement {
  const chosen = quickChoiceId(theme.occasionName);
  return (
    <div
      className={`relative rounded-[20px] bg-surface ${
        selected ? "border-2 border-brand" : "border border-hairline"
      }`}
    >
      {selected && <SceneCap variant={1} height={20} snowOnly />}
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className="flex min-h-[76px] w-full items-center gap-3.5 rounded-[20px] p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span
          className="flex h-11 w-11 flex-none items-center justify-center rounded-xl text-ink"
          style={{ background: tint }}
          aria-hidden="true"
        >
          <WandSparkles size={22} />
        </span>
        <span className="flex flex-col">
          <strong className="flex items-center gap-2 text-[17px] text-ink">
            {label}
            {badge && <Badge>{badge}</Badge>}
          </strong>
          <span className="text-sm text-muted">Any occasion, your own look</span>
        </span>
        {selected && (
          <Check className="ml-auto text-brand" size={22} strokeWidth={2.5} aria-hidden="true" />
        )}
      </button>
      {selected && (
        <div className="flex flex-col gap-3 px-4 pb-4">
          <Field id="b-occasion-name" label="What are you celebrating?" error={error}>
            <Input
              id="b-occasion-name"
              value={theme.occasionName}
              error={error}
              maxLength={OCCASION_NAME_MAX}
              autoComplete="off"
              placeholder="Farewell, first job, Eid..."
              onChange={(e) => onTheme({ ...theme, occasionName: e.target.value })}
            />
          </Field>
          <div role="group" aria-label="Quick choices" className="flex flex-wrap gap-2">
            {QUICK_CHOICES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={chosen === c.id}
                onClick={() => onTheme(applyQuickChoice(theme, c))}
                className={`min-h-11 rounded-full border px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  chosen === c.id
                    ? "border-brand bg-brand text-white"
                    : "border-hairline bg-surface text-ink"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
