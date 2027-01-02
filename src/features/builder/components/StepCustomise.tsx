"use client";

import React from "react";
import { CARD_FONT_VARIABLES } from "@/features/templates/custom/card-fonts";
import type { CustomTheme } from "@/features/templates/custom/theme";
import type { Panel } from "../hooks/use-panel";
import { useThemeHistory } from "../hooks/use-theme-history";
import { surpriseLook } from "../lib/custom-wish";
import type { BuilderState } from "../types";
import { CardTab } from "./customise/CardTab";
import { ColourTab } from "./customise/ColourTab";
import { CustomiseTabs, PANEL_ID, tabId } from "./customise/CustomiseTabs";
import { LookTab } from "./customise/LookTab";
import { MotionTab } from "./customise/MotionTab";
import { PanelHead } from "./customise/PanelHead";
import { PlayStage } from "./customise/PlayStage";
import { StickersTab } from "./customise/StickersTab";
import { TextTab } from "./customise/TextTab";
import { LivePreview } from "./LivePreview";

interface StepCustomiseProps {
  state: BuilderState;
  theme: CustomTheme;
  error?: string;
  onTheme: (theme: CustomTheme) => void;
  panel: Panel;
  playId: number;
  /** Plays the cover in the preview where it is. */
  onOpening: () => void;
}

/** Step 2 for "Make your own": the preview stays put while the choices scroll under the tabs. */
export function StepCustomise({
  state,
  theme,
  error,
  onTheme,
  panel,
  playId,
  onOpening,
}: StepCustomiseProps): React.ReactElement {
  const editor = useThemeHistory(theme, onTheme);
  const { tab } = panel;
  return (
    <div className={`${CARD_FONT_VARIABLES} flex min-h-0 flex-1 flex-col`}>
      <PanelHead
        canUndo={editor.canUndo}
        onUndo={editor.undo}
        onSurprise={() => editor.change(surpriseLook(theme))}
      />
      {/* On a computer the large preview beside the controls is used instead. */}
      <PlayStage view={panel.playView} onPlay={panel.play}>
        <LivePreview state={{ ...state, theme }} playId={playId} panel={panel.link} bare />
      </PlayStage>
      <CustomiseTabs value={tab} onChange={panel.openTab} />
      <div
        key={tab}
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={tabId(tab)}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-6 pt-3 lg:px-5 lg:pt-5"
      >
        {tab === "Look" && <LookTab editor={editor} />}
        {tab === "Colour" && <ColourTab editor={editor} />}
        {tab === "Text" && (
          <TextTab
            editor={editor}
            error={error}
            focusHeading={panel.focusHeading}
            onHeadingFocused={panel.headingFocused}
          />
        )}
        {tab === "Card" && <CardTab editor={editor} hasPhoto={state.photos.length > 0} />}
        {tab === "Stickers" && <StickersTab editor={editor} />}
        {tab === "Motion" && <MotionTab editor={editor} onOpening={onOpening} />}
      </div>
    </div>
  );
}
