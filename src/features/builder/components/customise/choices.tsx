import React from "react";
import {
  Balloon,
  Ban,
  Flower2,
  Heart,
  Leaf,
  Mail,
  PartyPopper,
  Pointer,
  Snowflake,
  Sparkles,
  Star,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { CARD_FONTS } from "@/features/templates/custom/card-fonts";
import { themeColours } from "@/features/templates/custom/colours";
import {
  DEFAULT_THEME,
  MOOD_IDS,
  MOODS,
  READY_PALETTE_IDS,
  type EffectId,
  type FontId,
  type MoodId,
  type OpeningId,
  type PaletteId,
  type StickerId,
} from "@/features/templates/custom/theme";
import type { Choice } from "./ChoiceGroup";

const capital = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);
const icon = (Icon: LucideIcon): React.JSX.Element => (
  <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
);

/** A little card in the palette's own colours. */
function Swatch({ palette, font }: { palette: PaletteId; font?: FontId }): React.JSX.Element {
  const { background, accent, soft } = themeColours({ ...DEFAULT_THEME, palette });
  const face = font && CARD_FONTS[font];
  return (
    <span
      aria-hidden="true"
      className="relative flex h-14 w-full items-center justify-center overflow-hidden rounded-xl ring-1 ring-black/10"
      style={{ background, color: accent }}
    >
      <span
        className="absolute -bottom-3 -right-3 h-9 w-9 rounded-full"
        style={{ background: soft }}
      />
      {face ? (
        <span
          className="text-[26px] leading-none"
          style={{ fontFamily: face.family, fontWeight: face.weight }}
        >
          Aa
        </span>
      ) : (
        <span className="h-5 w-5 rounded-full" style={{ background: accent }} />
      )}
    </span>
  );
}

export const MOOD_CHOICES: Choice<MoodId>[] = MOOD_IDS.map((id) => ({
  id,
  label: capital(id),
  art: <Swatch palette={MOODS[id].palette} font={MOODS[id].font} />,
}));

export const PALETTE_CHOICES: Choice<PaletteId>[] = READY_PALETTE_IDS.map((id) => ({
  id,
  label: capital(id),
  art: <Swatch palette={id} />,
}));

export const EFFECT_CHOICES: Choice<EffectId>[] = [
  { id: "confetti", label: "Confetti", art: icon(PartyPopper) },
  { id: "petals", label: "Petals", art: icon(Leaf) },
  { id: "hearts", label: "Hearts", art: icon(Heart) },
  { id: "sparkles", label: "Sparkles", art: icon(Sparkles) },
  { id: "snow", label: "Snow", art: icon(Snowflake) },
  { id: "none", label: "None", art: icon(Ban) },
];

const sample = (id: FontId): React.JSX.Element => (
  <span
    aria-hidden="true"
    className="flex h-10 items-center whitespace-nowrap text-[26px] leading-none"
    style={{ fontFamily: CARD_FONTS[id].family, fontWeight: CARD_FONTS[id].weight }}
  >
    With love
  </span>
);

export const FONT_CHOICES: Choice<FontId>[] = [
  { id: "classic", label: "Classic", art: sample("classic") },
  { id: "handwritten", label: "Handwritten", art: sample("handwritten") },
  { id: "modern", label: "Modern", art: sample("modern") },
  { id: "fancy", label: "Fancy", art: sample("fancy") },
];

export const OPENING_CHOICES: Choice<OpeningId>[] = [
  { id: "envelope", label: "Envelope", hint: "They tap a seal to open it", art: icon(Mail) },
  { id: "tap", label: "Simple cover", hint: "They tap once to open it", art: icon(Pointer) },
  { id: "direct", label: "Straight away", hint: "The card shows at once", art: icon(Zap) },
];

/** Two linked rings; the icon set has none. */
const rings = (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
  >
    <circle cx="8.5" cy="13" r="5.5" />
    <circle cx="15.5" cy="13" r="5.5" />
  </svg>
);

export const STICKER_CHOICES: Choice<StickerId>[] = [
  { id: "flower", label: "Flower", art: icon(Flower2) },
  { id: "heart", label: "Heart", art: icon(Heart) },
  { id: "balloon", label: "Balloon", art: icon(Balloon) },
  { id: "star", label: "Star", art: icon(Star) },
  { id: "rings", label: "Rings", art: rings },
  { id: "trophy", label: "Trophy", art: icon(Trophy) },
];
