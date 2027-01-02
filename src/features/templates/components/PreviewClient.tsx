"use client";

import { useSearchParams } from "next/navigation";
import React, { useEffect, useState, useSyncExternalStore } from "react";
import {
  PREVIEW_CONTENT,
  PREVIEW_DRAWN,
  PREVIEW_END,
  PREVIEW_PLAY,
  PREVIEW_READY,
  readPreviewContent,
  readPreviewMessage,
  type PreviewContent,
} from "./preview-messages";
import { TemplateRenderer } from "./TemplateRenderer";
import { usePreviewPanel } from "./use-preview-panel";
import { SAMPLE_PHOTO } from "../custom/sample-photo";

const OPEN_AFTER_MS = 1500;

const subscribeNone = (): (() => void) => () => undefined;

function ReportDrawn(): null {
  useEffect(() => {
    if (window.parent === window) return;
    window.parent.postMessage({ type: PREVIEW_DRAWN }, window.location.origin);
  }, []);
  return null;
}

/** Full-screen template render for iframes (see TemplateFrame). No chrome, no tracking. */
export function PreviewClient(): React.JSX.Element | null {
  const sp = useSearchParams();
  const photo = sp.get("photo");
  const framed = useSyncExternalStore(
    subscribeNone,
    () => window.parent !== window,
    () => true,
  );
  // The words and the look arrive as messages, so the card changes without reloading.
  const [sent, setSent] = useState<PreviewContent | null>(null);
  const [play, setPlay] = useState<{ id: number; height?: number } | null>(null);
  const panelOn = usePreviewPanel();
  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent<unknown>): void => {
      const message = readPreviewMessage(event, window.parent);
      if (message?.type === PREVIEW_CONTENT) {
        const content = readPreviewContent(message.content);
        if (content) setSent(content);
      }
      // The card is drawn again without its cover.
      if (message?.type === PREVIEW_END) setPlay(null);
      if (message?.type === PREVIEW_PLAY && message.play !== undefined) {
        setSent((prev) => prev && { ...prev, theme: message.theme });
        setPlay({ id: message.play, height: message.height });
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  // Drawing before the words arrive would flash an empty card.
  if (framed && !sent) return null;
  return (
    <TemplateRenderer
      // A new key starts the template again, which also drops the timers of the last play.
      key={play?.id ?? 0}
      templateId={sp.get("t") ?? ""}
      whenDrawn={<ReportDrawn />}
      props={{
        recipientName: sent?.recipientName ?? "",
        senderName: sent?.senderName ?? "",
        message: sent?.message ?? "",
        occasion: sp.get("occasion") ?? "birthday",
        photos: photo ? [photo] : panelOn ? [SAMPLE_PHOTO] : [],
        content: sent?.theme ? { theme: sent.theme } : {},
        autoOpen: !play,
        previewCover: play ? { openAfterMs: OPEN_AFTER_MS, height: play.height } : undefined,
      }}
    />
  );
}
