import type { CustomTheme } from "@/features/templates/custom/theme";
import type { KeepSelection } from "@/features/keep/lib/keep-for";

export interface BuilderState {
  occasion: string;
  templateId: string;
  /** Shown on the card: a person's name, or a group label like "Friends & Family". */
  recipientName: string;
  /** "group" = one link sent to many people (can be personalized with ?to=Name). */
  audience?: "one" | "group";
  senderName: string;
  message: string;
  photos: string[]; // preview / Cloudinary URLs
  photoPublicId?: string;
  /** Optional voice message, already uploaded to Cloudinary. */
  voice?: VoiceClip;
  /** How long the wish stays (default 7 days). Sent beside the content, never in it. */
  keep?: KeepSelection;
  /** Recipients may react to the wish (default true). */
  reactionsEnabled?: boolean;
  /** Look of a "Make your own" wish, as typed so far (see `wishTheme` for the safe one). */
  theme?: BuilderTheme;
}

/** The theme while it is being made. `baseLook` stays on this device. */
export interface BuilderTheme extends CustomTheme {
  /** Which starting look was applied: "start" or a quick choice's id. */
  baseLook?: string;
}

export interface VoiceClip {
  url: string;
  publicId: string;
  /** Seconds, at most 60. */
  duration: number;
}

export interface ApiTemplate {
  id: string;
  name: string;
  occasion: string;
  description: string;
  featured?: boolean;
  badge?: string | null;
}

export type BuilderStep = 1 | 2 | 3;
