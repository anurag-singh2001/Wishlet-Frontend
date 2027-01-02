import type { Measure } from "../custom/word-fit";
import type { HindiShaper } from "./hindi-shaper";

export interface StoryCardProps {
  recipientName: string;
  senderName: string;
  message: string;
  photo?: string;
  occasion: string;
  /** `content.theme` of a "Make your own" wish; other cards ignore it. */
  theme?: unknown;
  /** Draws joined Hindi letters; set when the wish has any. */
  hindi?: HindiShaper;
  /** Real text widths of a "Make your own" wish's heading font. */
  measure?: Measure;
  /** Reveal stage 0-4 for the animated story; undefined shows everything. */
  reveal?: number;
}

export interface StoryPalette {
  bg: string;
  accent: string;
  title: string;
  heading: string;
  body: string;
  muted: string;
  frame: string;
  serif: boolean;
  /** Base font family; must be loaded for the template in `fonts.ts`. */
  font?: string;
}
