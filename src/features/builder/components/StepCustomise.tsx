"use client";

import React, { useState } from "react";
import { Dices } from "lucide-react";
import { Field, Input } from "@/components/ui";
import { TemplateFrame } from "@/features/templates/components/TemplateFrame";
import { CARD_FONT_VARIABLES } from "@/features/templates/custom/card-fonts";
import { MOODS, TITLE_MAX, type CustomTheme } from "@/features/templates/custom/theme";
import { currentMood, surpriseLook, wishTheme } from "../lib/custom-wish";
import type { BuilderState } from "../types";
import { ChoiceGroup } from "./customise/ChoiceGroup";
import {
  EFFECT_CHOICES,
  FONT_CHOICES,
  MOOD_CHOICES,
  PALETTE_CHOICES,
  STICKER_CHOICES,
} from "./customise/choices";
import { CustomiseTabs, PANEL_ID, tabId, type Tab } from "./customise/CustomiseTabs";
import { OpeningField } from "./customise/OpeningField";

interface StepCustomiseProps {
  state: BuilderState;
  theme: CustomTheme;
  error?: string;
  onTheme: (theme: CustomTheme) => void;
  playId: number;
  onPlay: () => void;
}

/** Step 2 for "Make your own": the preview stays put while the choices scroll under it. */
export function StepCustomise({
  state,
  theme,
  error,
  onTheme,
  playId,
  onPlay,
}: StepCustomiseProps): React.ReactElement {
  const [tab, setTab] = useState<Tab>("Mood");
  const set = (change: Partial<CustomTheme>): void => onTheme({ ...theme, ...change });
  return (
    <div className={`${CARD_FONT_VARIABLES} flex min-h-0 flex-1 flex-col`}>
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4 lg:pt-6">
        <h1 className="font-display text-[21px] font-extrabold leading-tight xs:text-[24px] text-ink lg:text-[30px]">
          Design your wish
        </h1>
        <button
          type="button"
          onClick={() => onTheme(surpriseLook(theme))}
          className="flex min-h-11 flex-none items-center gap-2 rounded-full bg-brand-soft px-4 text-sm font-bold text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Dices size={18} aria-hidden="true" />
          Surprise me
        </button>
      </div>
      {/* On a computer the large preview beside the controls is used instead. */}
      <div className="flex-none bg-brand-soft px-5 pt-3 lg:hidden">
        <div className="mx-auto h-[30dvh] w-[min(62vw,250px)] overflow-hidden rounded-t-[22px] border-[5px] border-b-0 border-ink">
          <TemplateFrame
            templateId={state.templateId}
            recipientName={state.recipientName || "Priya"}
            senderName={state.senderName || "You"}
            message={state.message || "Your message will appear here."}
            occasion={state.occasion}
            theme={wishTheme({ ...state, theme })}
            playId={playId}
            cover
            alignTop
            title="Live preview of your wish"
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        <Field
          id="b-title"
          label="Heading on the card"
          hint="Leave out their name. It goes just below."
          error={error}
          className="py-4"
        >
          <Input
            id="b-title"
            value={theme.title}
            error={error}
            hasHint
            maxLength={TITLE_MAX}
            autoComplete="off"
            onChange={(e) => set({ title: e.target.value })}
          />
        </Field>
        <div className="sticky top-0 z-10 -mx-5 bg-ground px-5">
          <CustomiseTabs value={tab} onChange={setTab} />
        </div>
        <div
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={tabId(tab)}
          className="flex flex-col gap-6 pt-4"
        >
          {tab === "Mood" && (
            <ChoiceGroup
              label="Mood"
              choices={MOOD_CHOICES}
              value={currentMood(theme)}
              onChange={(id) => set(MOODS[id])}
              columns="grid-cols-3"
            />
          )}
          {tab === "Colours" && (
            <ChoiceGroup
              label="Colours"
              choices={PALETTE_CHOICES}
              value={theme.palette}
              onChange={(palette) => set({ palette })}
              columns="grid-cols-3 sm:grid-cols-4"
            />
          )}
          {tab === "Effect" && (
            <ChoiceGroup
              label="Effect"
              choices={EFFECT_CHOICES}
              value={theme.effect}
              onChange={(effect) => set({ effect })}
              columns="grid-cols-3"
            />
          )}
          {tab === "Font" && (
            <ChoiceGroup
              label="Font"
              choices={FONT_CHOICES}
              value={theme.font}
              onChange={(font) => set({ font })}
              columns="grid-cols-2"
            />
          )}
          {tab === "Extras" && (
            <>
              <ChoiceGroup
                label="Sticker"
                heading
                choices={STICKER_CHOICES}
                value={theme.sticker}
                onChange={(sticker) => set({ sticker })}
                columns="grid-cols-3"
              />
              <OpeningField
                value={theme.opening}
                onChange={(opening) => {
                  set({ opening });
                  if (opening !== "direct") onPlay();
                }}
                onPlay={onPlay}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
