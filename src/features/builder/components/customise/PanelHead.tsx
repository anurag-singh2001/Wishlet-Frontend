import React from "react";
import { Dices, Undo2 } from "lucide-react";

interface PanelHeadProps {
  canUndo: boolean;
  onUndo: () => void;
  onSurprise: () => void;
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function PanelHead({ canUndo, onUndo, onSurprise }: PanelHeadProps): React.ReactElement {
  return (
    <div className="flex flex-none items-center gap-2 px-4 py-2 lg:px-5 lg:py-4">
      <h1 className="min-w-0 flex-1 font-display text-[19px] font-extrabold leading-tight text-ink xs:text-[22px] lg:text-[28px]">
        Design your wish
      </h1>
      {/* Not `disabled`: the keyboard focus must not be lost with the last step. */}
      <button
        type="button"
        aria-label="Undo"
        aria-disabled={!canUndo}
        onClick={onUndo}
        className={`flex h-11 w-11 flex-none items-center justify-center rounded-full ${FOCUS} ${canUndo ? "text-brand-deep" : "cursor-default text-muted/50"}`}
      >
        <Undo2 size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onSurprise}
        className={`flex min-h-11 flex-none items-center gap-2 whitespace-nowrap rounded-full bg-brand-soft px-3.5 text-sm font-bold text-brand-deep ${FOCUS}`}
      >
        <Dices size={18} aria-hidden="true" />
        Surprise me
      </button>
    </div>
  );
}
