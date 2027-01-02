"use client";
import React, { useEffect, useRef } from "react";
import { Field, Input } from "@/components/ui";
import { CARD_FONTS } from "@/features/templates/custom/card-fonts";
import {
  ALIGN_IDS,
  CLOSING_IDS,
  CLOSING_TEXT_MAX,
  FONT_IDS,
  TITLE_MAX,
  type Level,
} from "@/features/templates/custom/theme";
import type { ThemeEditor } from "../../hooks/use-theme-history";
import { ChoiceGroup } from "./ChoiceGroup";
import { ALIGN_LABELS, CLOSING_LABELS, FONT_LABELS } from "./options";
import { RangeField } from "./RangeField";

const FONT_CHOICES = FONT_IDS.map((id) => ({
  id,
  label: FONT_LABELS[id],
  art: (
    <span
      aria-hidden="true"
      className="flex h-8 items-center whitespace-nowrap text-[17px] leading-none xs:text-[21px]"
      style={{ fontFamily: CARD_FONTS[id].family, fontWeight: CARD_FONTS[id].weight }}
    >
      With love
    </span>
  ),
}));

const SIZES = ["very small", "small", "medium", "large", "very large"];

interface TextTabProps {
  editor: ThemeEditor;
  error?: string;
  focusHeading: boolean;
  onHeadingFocused: () => void;
}

export function TextTab({
  editor,
  error,
  focusHeading,
  onHeadingFocused,
}: TextTabProps): React.ReactElement {
  const { theme, change, seal } = editor;
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focusHeading) return;
    heading.current?.querySelector("input")?.focus();
    onHeadingFocused();
  }, [focusHeading, onHeadingFocused]);

  return (
    <>
      <div ref={heading}>
        <Field
          id="b-title"
          label="Heading on the card"
          hint="Leave out their name. It goes just below."
          error={error}
        >
          <Input
            id="b-title"
            className="text-base"
            value={theme.title}
            error={error}
            hasHint
            maxLength={TITLE_MAX}
            autoComplete="off"
            onChange={(e) => change({ title: e.target.value }, "heading")}
            onBlur={seal}
          />
        </Field>
      </div>
      <ChoiceGroup
        label="Font"
        choices={FONT_CHOICES}
        value={theme.font}
        onChange={(font) => change({ font })}
        columns="grid-cols-3"
      />
      <RangeField
        label="Heading size"
        value={theme.titleSize}
        spoken={(v) => SIZES[v - 1]}
        ends={["Small", "Large"]}
        onChange={(v, key) => change({ titleSize: v as Level }, key)}
        onEnd={seal}
      />
      <ChoiceGroup
        label="Line up"
        choices={ALIGN_IDS.map((id) => ({ id, label: ALIGN_LABELS[id] }))}
        value={theme.align}
        onChange={(align) => change({ align })}
      />
      <ChoiceGroup
        label="Closing line"
        choices={CLOSING_IDS.map((id) => ({ id, label: CLOSING_LABELS[id] }))}
        value={theme.closing}
        onChange={(closing) => change({ closing })}
      />
      {theme.closing === "own" && (
        <Input
          id="b-closing"
          aria-label="Your closing line"
          className="flex-none text-base"
          placeholder="Your team forever"
          value={theme.closingText ?? ""}
          maxLength={CLOSING_TEXT_MAX}
          autoComplete="off"
          onChange={(e) => change({ closingText: e.target.value }, "closingText")}
          onBlur={seal}
        />
      )}
    </>
  );
}
