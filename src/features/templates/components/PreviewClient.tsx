"use client";

import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { PREVIEW_READY, PREVIEW_THEME, readPreviewMessage } from "./preview-messages";
import { TemplateRenderer } from "./TemplateRenderer";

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
  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent<unknown>): void => {
      const message = readPreviewMessage(event, window.parent);
      if (message?.type === PREVIEW_THEME) setSent({ theme: message.theme });
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <TemplateRenderer
      templateId={sp.get("t") ?? ""}
      props={{
        recipientName: sp.get("to") ?? "",
        senderName: sp.get("from") ?? "",
        message: sp.get("msg") ?? "",
        occasion: sp.get("occasion") ?? "birthday",
        photos: photo ? [photo] : [],
        content: sent ?? parseTheme(sp.get("theme")),
        autoOpen: true,
      }}
    />
  );
}
