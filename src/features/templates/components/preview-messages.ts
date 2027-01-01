/** Messages between TemplateFrame and its preview iframe, so a new look shows without a reload. */
export const PREVIEW_READY = "wishlet:preview-ready";
export const PREVIEW_THEME = "wishlet:preview-theme";

/** Show the cover of this look, then let it open by itself. */
export const PREVIEW_PLAY = "wishlet:preview-play";

const TYPES = [PREVIEW_READY, PREVIEW_THEME, PREVIEW_PLAY] as const;

export interface PreviewMessage {
  type: (typeof TYPES)[number];
  theme?: unknown;
  /** PREVIEW_PLAY: a new number restarts the opening. */
  play?: number;
  /** PREVIEW_PLAY: how much of the page height the frame shows, when its bottom is cropped. */
  height?: number;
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
