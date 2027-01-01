import React from "react";
import { Play } from "lucide-react";
import type { OpeningId } from "@/features/templates/custom/theme";
import { ChoiceGroup } from "./ChoiceGroup";
import { OPENING_CHOICES } from "./choices";

interface OpeningFieldProps {
  value: OpeningId;
  onChange: (opening: OpeningId) => void;
  onPlay: () => void;
}

/** "How it opens", with a button to watch it again in the preview. */
export function OpeningField({ value, onChange, onPlay }: OpeningFieldProps): React.ReactElement {
  return (
    <div className="flex flex-col items-start gap-2.5">
      <div className="w-full">
        <ChoiceGroup
          label="How it opens"
          heading
          row
          choices={OPENING_CHOICES}
          value={value}
          onChange={onChange}
          columns="grid-cols-1"
        />
      </div>
      {value !== "direct" && (
        <button
          type="button"
          onClick={onPlay}
          className="flex min-h-11 items-center gap-2 rounded-full bg-brand-soft px-4 text-sm font-bold text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Play size={16} aria-hidden="true" />
          Play opening
        </button>
      )}
    </div>
  );
}
