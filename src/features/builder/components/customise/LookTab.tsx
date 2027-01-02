import React from "react";
import { MOOD_IDS } from "@/features/templates/custom/theme";
import type { ThemeEditor } from "../../hooks/use-theme-history";
import { currentMood, startLook } from "../../lib/custom-wish";
import { PANEL_MOODS } from "../../lib/panel-moods";
import { Swatch } from "./art";
import { ChoiceGroup } from "./ChoiceGroup";
import { MOOD_LABELS } from "./options";

const MOOD_CHOICES = MOOD_IDS.map((id) => ({
  id,
  label: MOOD_LABELS[id],
  art: <Swatch palette={PANEL_MOODS[id].palette} font={PANEL_MOODS[id].font} />,
}));

export function LookTab({ editor }: { editor: ThemeEditor }): React.ReactElement {
  return (
    <>
      <ChoiceGroup
        label="Start with a look"
        choices={MOOD_CHOICES}
        value={currentMood(editor.theme)}
        onChange={(id) => editor.change(PANEL_MOODS[id])}
        columns="grid-cols-3"
      />
      <p className="text-[13px] text-muted">
        Then change anything in the other tabs, or tap a part of the card.
      </p>
      <button
        type="button"
        onClick={() => editor.change(startLook(editor.theme))}
        className="min-h-11 flex-none rounded-full bg-brand-soft px-4 text-sm font-bold text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Start again
      </button>
    </>
  );
}
