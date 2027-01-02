import React from "react";
import { PATTERN_IDS, PHOTO_SHAPE_IDS } from "@/features/templates/custom/theme";
import type { ThemeEditor } from "../../hooks/use-theme-history";
import { PatternSwatch, ShapeIcon } from "./art";
import { ChoiceGroup } from "./ChoiceGroup";
import { PATTERN_LABELS, SHAPE_LABELS } from "./options";

export function CardTab({
  editor,
  hasPhoto,
}: {
  editor: ThemeEditor;
  hasPhoto: boolean;
}): React.ReactElement {
  const { theme, change } = editor;
  return (
    <>
      <ChoiceGroup
        label="Background"
        choices={PATTERN_IDS.map((id) => ({
          id,
          label: PATTERN_LABELS[id],
          art: <PatternSwatch pattern={id} colour={theme} />,
        }))}
        value={theme.pattern}
        onChange={(pattern) => change({ pattern })}
        columns="grid-cols-3"
      />
      <ChoiceGroup
        label="Photo shape"
        choices={PHOTO_SHAPE_IDS.map((id) => ({
          id,
          label: SHAPE_LABELS[id],
          art: <ShapeIcon shape={id} />,
        }))}
        value={theme.photoShape}
        onChange={(photoShape) => change({ photoShape })}
        columns="grid-cols-4"
      />
      {!hasPhoto && (
        <p className="text-[13px] text-muted">
          The picture is only a sample. You can add your photo in the next step.
        </p>
      )}
    </>
  );
}
