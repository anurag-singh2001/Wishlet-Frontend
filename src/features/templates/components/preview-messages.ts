/** Messages between TemplateFrame and its preview iframe, so typing shows without a reload. */
export const PREVIEW_READY = "wishlet:preview-ready";
/** The words and, for "Make your own", the look. Sent, so they never appear in an address. */
export const PREVIEW_CONTENT = "wishlet:preview-content";

/** Show the cover of this look, then let it open by itself. */
export const PREVIEW_PLAY = "wishlet:preview-play";
/** Drop a play that is under way and show the opened card. */
export const PREVIEW_END = "wishlet:preview-end";
/** The card is on the screen, so the frame can be shown. */
export const PREVIEW_DRAWN = "wishlet:preview-drawn";
/** The tweaks panel is (or is no longer) in charge of this preview; may ask to show a part. */
export const PREVIEW_PANEL = "wishlet:preview-panel";
/** From the preview: a part of the card was tapped. */
export const PREVIEW_PART = "wishlet:preview-part";

const TYPES = [
  PREVIEW_READY,
  PREVIEW_CONTENT,
  PREVIEW_PLAY,
  PREVIEW_END,
  PREVIEW_DRAWN,
  PREVIEW_PANEL,
  PREVIEW_PART,
] as const;

export interface PreviewContent {
  recipientName: string;
  senderName: string;
  message: string;
  theme?: unknown;
}

export interface PreviewMessage {
  type: (typeof TYPES)[number];
  content?: unknown;
  theme?: unknown;
  /** PREVIEW_PLAY: a new number restarts the opening. */
  play?: number;
  /** PREVIEW_PLAY: how much of the page height the frame shows, when its bottom is cropped. */
  height?: number;
  /** PREVIEW_PANEL: whether the panel is there. */
  on?: boolean;
  /** PREVIEW_PANEL: the part to scroll to. */
  show?: unknown;
  /** PREVIEW_PART: the part that was tapped. */
  part?: unknown;
}

/** The message, if it comes from the expected window of this site. */
export function readPreviewMessage(
  event: MessageEvent<unknown>,
  from: Window | null | undefined,
): PreviewMessage | null {
  if (event.origin !== window.location.origin || !from || event.source !== from) return null;
  const { data } = event;
  if (typeof data !== "object" || data === null || !("type" in data)) return null;
  return TYPES.some((type) => type === data.type) ? (data as PreviewMessage) : null;
}

export function readPreviewContent(value: unknown): PreviewContent | null {
  if (typeof value !== "object" || value === null) return null;
  const { recipientName, senderName, message, theme } = value as Record<string, unknown>;
  if (
    typeof recipientName !== "string" ||
    typeof senderName !== "string" ||
    typeof message !== "string"
  ) {
    return null;
  }
  return { recipientName, senderName, message, theme };
}
