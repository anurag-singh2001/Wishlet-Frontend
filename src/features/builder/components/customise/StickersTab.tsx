import React from "react";
import { STICKER_IDS, STICKER_PLACE_IDS, type Level } from "@/features/templates/custom/theme";
import { ThemeSticker } from "@/features/templates/custom/ThemeSticker";
import type { ThemeEditor } from "../../hooks/use-theme-history";
import { ChoiceGroup } from "./ChoiceGroup";
import { PLACE_LABELS, STICKER_LABELS } from "./options";
import { RangeField } from "./RangeField";

const STICKER_CHOICES = STICKER_IDS.map((id) => ({
  id,
  label: STICKER_LABELS[id],
  art: (
    <ThemeSticker
      sticker={id}
      accent="var(--color-brand)"
      soft="color-mix(in srgb, var(--color-brand) 40%, #fff)"
      height={32}
    />
  ),
}));

const SIZES = ["very small", "small", "medium", "large", "very large"];

export function StickersTab({ editor }: { editor: ThemeEditor }): React.ReactElement {
  const { theme, change, seal } = editor;
  return (
    <>
      <ChoiceGroup
        label="Sticker"
        choices={STICKER_CHOICES}
        value={theme.sticker}
        onChange={(sticker) => change({ sticker })}
        columns="grid-cols-4"
      />
      <RangeField
        label="Size"
        value={theme.stickerSize}
        spoken={(v) => SIZES[v - 1]}
        ends={["Small", "Large"]}
        onChange={(v, key) => change({ stickerSize: v as Level }, key)}
        onEnd={seal}
      />
      <ChoiceGroup
        label="Where"
        choices={STICKER_PLACE_IDS.map((id) => ({ id, label: PLACE_LABELS[id] }))}
        value={theme.stickerPlace}
        onChange={(stickerPlace) => change({ stickerPlace })}
      />
    </>
  );
}
