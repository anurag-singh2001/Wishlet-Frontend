"use client";

import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { PREVIEW_PLAY, PREVIEW_READY, PREVIEW_THEME, readPreviewMessage } from "./preview-messages";
import { TemplateRenderer } from "./TemplateRenderer";

const OPEN_AFTER_MS = 1500;

/** The `theme` query value; templates turn anything unusable into a safe theme. */
function parseTheme(raw: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    return { theme: JSON.parse(raw) as unknown };
  } catch {
    return {};
  }
}

/** Full-screen template render for iframes (see TemplateFrame). No chrome, no tracking. */
export function PreviewClient(): React.JSX.Element {
  const sp = useSearchParams();
  const photo = sp.get("photo");
  // The builder sends each new look as a message, so the card changes without reloading.
  const [sent, setSent] = useState<{ theme: unknown } | null>(null);
  const [play, setPlay] = useState<{ id: number; height?: number } | null>(null);
  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent<unknown>): void => {
      const message = readPreviewMessage(event, window.parent);
      if (message?.type === PREVIEW_THEME) setSent({ theme: message.theme });
      if (message?.type === PREVIEW_PLAY && message.play !== undefined) {
        setSent({ theme: message.theme });
        setPlay({ id: message.play, height: message.height });
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <TemplateRenderer
      // A new key starts the template again, which also drops the timers of the last play.
      key={play?.id ?? 0}
      templateId={sp.get("t") ?? ""}
      props={{
        recipientName: sp.get("to") ?? "",
        senderName: sp.get("from") ?? "",
        message: sp.get("msg") ?? "",
        occasion: sp.get("occasion") ?? "birthday",
        photos: photo ? [photo] : [],
        content: sent ?? parseTheme(sp.get("theme")),
        autoOpen: !play,
        previewCover: play ? { openAfterMs: OPEN_AFTER_MS, height: play.height } : undefined,
      }}
    />
  );
}
