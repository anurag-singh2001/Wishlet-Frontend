/** Messages between TemplateFrame and its preview iframe, so a new look shows without a reload. */
export const PREVIEW_READY = "wishlet:preview-ready";
export const PREVIEW_THEME = "wishlet:preview-theme";

export interface PreviewMessage {
  type: typeof PREVIEW_READY | typeof PREVIEW_THEME;
  theme?: unknown;
}

/** The message, if it comes from the expected window of this site. */
export function readPreviewMessage(
  event: MessageEvent<unknown>,
  from: Window | null | undefined,
): PreviewMessage | null {
  if (event.origin !== window.location.origin || !from || event.source !== from) return null;
  const { data } = event;
  if (typeof data !== "object" || data === null || !("type" in data)) return null;
  return data.type === PREVIEW_READY || data.type === PREVIEW_THEME
    ? (data as PreviewMessage)
    : null;
}
