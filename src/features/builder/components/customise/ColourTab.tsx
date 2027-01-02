import React from "react";
import { READY_PALETTE_IDS, type Level } from "@/features/templates/custom/theme";
import type { ThemeEditor } from "../../hooks/use-theme-history";
import { Swatch } from "./art";
import { ChoiceGroup } from "./ChoiceGroup";
import { PALETTE_LABELS } from "./options";
import { RangeField } from "./RangeField";

const PALETTE_CHOICES = READY_PALETTE_IDS.map((id) => ({
  id,
  label: PALETTE_LABELS[id],
  art: <Swatch palette={id} />,
}));

const HUES = [0, 60, 120, 180, 240, 300, 359].map((h) => `hsl(${h} 75% 52%)`).join(", ");

/** The nearest everyday name, so the slider says more than a number. */
const NAMES = "red orange yellow lime green teal cyan blue indigo purple pink rose".split(" ");
const hueName = (hue: number): string => NAMES[Math.round(hue / 30) % NAMES.length];

const STRENGTHS = ["very soft", "soft", "medium", "bold", "very bold"];

export function ColourTab({ editor }: { editor: ThemeEditor }): React.ReactElement {
  const { theme, change, seal } = editor;
  return (
    <>
      <RangeField
        label="Pick any colour"
        min={0}
        max={359}
        value={theme.hue}
        spoken={hueName}
        onChange={(hue, key) => change({ hue, palette: "own" }, key)}
        onEnd={seal}
        style={
          {
            "--track": `linear-gradient(90deg, ${HUES})`,
            "--knob": `hsl(${theme.hue} 75% 45%)`,
          } as React.CSSProperties
        }
      />
      {theme.palette === "own" && (
        <>
          <RangeField
            label="Strength"
            value={theme.strength}
            spoken={(v) => STRENGTHS[v - 1]}
            ends={["Soft", "Bold"]}
            onChange={(v, key) => change({ strength: v as Level }, key)}
            onEnd={seal}
          />
          <ChoiceGroup
            label="Card"
            choices={[
              { id: "light", label: "Light" },
              { id: "dark", label: "Dark" },
            ]}
            value={theme.dark ? "dark" : "light"}
            onChange={(id) => change({ dark: id === "dark" })}
          />
        </>
      )}
      <ChoiceGroup
        label="Or a ready set"
        choices={PALETTE_CHOICES}
        value={theme.palette === "own" ? null : theme.palette}
        onChange={(palette) => change({ palette })}
        columns="grid-cols-4"
      />
      <p className="text-[13px] text-muted">
        Shades adjust themselves so the words are always easy to read. Adding a photo in the next
        step? You can match its colour there.
      </p>
    </>
  );
}
