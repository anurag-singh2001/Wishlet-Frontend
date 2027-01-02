import React from "react";
import type { PanelLink } from "@/features/templates/components/use-preview-link";
import type { BuilderState } from "../types";
import { LivePreview } from "./LivePreview";

interface PreviewAsideProps {
  state: BuilderState;
  playId: number;
  /** Set on the tweaks panel's step, which also gets "Play opening". */
  panel?: PanelLink;
  onPlay: () => void;
}

/** The large preview beside the steps on a computer. */
export function PreviewAside({
  state,
  playId,
  panel,
  onPlay,
}: PreviewAsideProps): React.ReactElement {
  return (
    <aside className="hidden flex-1 flex-col items-center justify-center gap-3.5 bg-brand-soft p-8 lg:flex">
      <LivePreview state={state} playId={playId} panel={panel} />
      {panel && (
        <button
          type="button"
          onClick={onPlay}
          className="min-h-11 rounded-full bg-surface px-4 text-sm font-bold text-brand-deep shadow-[0_2px_10px_#17142b2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Play opening
        </button>
      )}
    </aside>
  );
}
