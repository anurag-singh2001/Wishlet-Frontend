import React from "react";
import { EFFECT_IDS, OPENING_IDS, type Level } from "@/features/templates/custom/theme";
import type { ThemeEditor } from "../../hooks/use-theme-history";
import { ChoiceGroup } from "./ChoiceGroup";
import { EFFECT_LABELS, OPENING_LABELS } from "./options";
import { RangeField } from "./RangeField";

const AMOUNTS = ["very little", "a little", "medium", "quite a lot", "a lot"];

export function MotionTab({
  editor,
  onOpening,
}: {
  editor: ThemeEditor;
  /** Shows the chosen cover in the preview. */
  onOpening: () => void;
}): React.ReactElement {
  const { theme, change, seal } = editor;
  return (
    <>
      <ChoiceGroup
        label="Effect"
        choices={EFFECT_IDS.map((id) => ({ id, label: EFFECT_LABELS[id] }))}
        value={theme.effect}
        onChange={(effect) => change({ effect })}
      />
      {theme.effect !== "none" && (
        <RangeField
          label="How much"
          value={theme.amount}
          spoken={(v) => AMOUNTS[v - 1]}
          ends={["A little", "A lot"]}
          onChange={(v, key) => change({ amount: v as Level }, key)}
          onEnd={seal}
        />
      )}
      <ChoiceGroup
        label="How it opens"
        choices={OPENING_IDS.map((id) => ({ id, label: OPENING_LABELS[id] }))}
        value={theme.opening}
        onChange={(opening) => {
          change({ opening });
          if (opening !== "direct") onOpening();
        }}
      />
    </>
  );
}
