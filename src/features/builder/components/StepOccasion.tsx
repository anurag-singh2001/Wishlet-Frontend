import React from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui";
import { SceneCap } from "@/features/festivals/components/SceneCap";
import { LANDING_OCCASIONS } from "@/features/landing/lib/occasion-icons";
import { useSiteConfig } from "@/features/site-config/hooks/use-site-config";
import { useActiveFestival } from "@/features/festivals/components/FestivalProvider";
import { CUSTOM_OCCASION, type CustomTheme } from "@/features/templates/custom/theme";
import { templatesFor, withCustomFirst } from "../lib/occasions";
import type { ApiTemplate } from "../types";
import { CustomOccasionCard } from "./CustomOccasionCard";

interface StepOccasionProps {
  value: string;
  templates: ApiTemplate[];
  onSelect: (id: string) => void;
  customTheme: CustomTheme;
  customError?: string;
  onCustomTheme: (theme: CustomTheme) => void;
}

export function StepOccasion({
  value,
  templates,
  onSelect,
  customTheme,
  customError,
  onCustomTheme,
}: StepOccasionProps): React.ReactElement {
  const { occasions } = useSiteConfig();
  const festival = useActiveFestival();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-[30px] font-extrabold text-ink">
        What&apos;s the occasion?
      </h1>
      <div role="radiogroup" aria-label="Occasion" className="flex flex-col gap-4">
        {withCustomFirst(occasions, festival?.id ?? null).map((o) => {
          const selected = value === o.id;
          if (o.id === CUSTOM_OCCASION) {
            return (
              <CustomOccasionCard
                key={o.id}
                label={o.label}
                tint={o.tint}
                badge={o.badge}
                selected={selected}
                theme={customTheme}
                error={customError}
                onSelect={() => onSelect(o.id)}
                onTheme={onCustomTheme}
              />
            );
          }
          const count = templatesFor(templates, o.id).length;
          const art = LANDING_OCCASIONS.find((a) => a.id === o.id);
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(o.id)}
              className={`relative flex min-h-[76px] items-center gap-3.5 rounded-[20px] bg-surface p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                selected ? "border-2 border-brand" : "border border-hairline"
              }`}
            >
              {selected && <SceneCap variant={1} height={20} snowOnly />}
              <span
                className="flex h-11 w-11 flex-none items-center justify-center rounded-xl"
                style={{ background: o.tint }}
                aria-hidden="true"
              >
                {art && (
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={art.stroke}
                    strokeWidth="2"
                  >
                    {art.icon}
                  </svg>
                )}
              </span>
              <span className="flex flex-col">
                <strong className="flex items-center gap-2 text-[17px] text-ink">
                  {o.label}
                  {o.badge && <Badge>{o.badge}</Badge>}
                </strong>
                <span className="text-sm text-[#4B4766]">
                  {count} {count === 1 ? "design" : "designs"}
                </span>
              </span>
              {selected && (
                <Check
                  className="ml-auto text-brand"
                  size={22}
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
