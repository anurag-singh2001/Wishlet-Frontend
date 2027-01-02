import { useEffect, useRef, useState, type RefObject } from "react";
import { readCardPart, type CardPart } from "../custom/parts";
import { createFrameThrottle, type FrameThrottle } from "./frame-throttle";
import { createPlayQueue } from "./play-queue";
import {
  PREVIEW_CONTENT,
  PREVIEW_DRAWN,
  PREVIEW_END,
  PREVIEW_PANEL,
  PREVIEW_PART,
  PREVIEW_PLAY,
  PREVIEW_READY,
  readPreviewMessage,
  type PreviewContent,
  type PreviewMessage,
} from "./preview-messages";

/** What the tweaks panel asks of its preview. */
export interface PanelLink {
  /** Scroll to this part; a new `id` asks again. */
  show: { part: CardPart; id: number };
  /** A new number ends a play that may still be on its cover. */
  endId: number;
  /** A part of the card was tapped. */
  onPart: (part: CardPart) => void;
}

interface PreviewLinkOptions {
  frameRef: RefObject<HTMLIFrameElement | null>;
  src: string;
  /** The words and look, as the JSON of a `PreviewContent`. */
  content: string;
  playId?: number;
  panel?: PanelLink;
  visibleHeight: () => number | undefined;
  /** The page at `src` has put its card on the screen. */
  onDrawn: (src: string) => void;
}

/** Sends the words, the look and play requests to the preview page. */
export function usePreviewLink(options: PreviewLinkOptions): void {
  const { frameRef, src, content, playId, panel } = options;
  const latest = useRef(options);
  const seenPlay = useRef(playId);
  const throttle = useRef<FrameThrottle | null>(null);
  const [queue] = useState(createPlayQueue);
  const panelOn = Boolean(panel);
  const showId = panel?.show.id;
  const endId = panel?.endId;
  const seenEnd = useRef(endId);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => queue.reset(), [src, queue]);

  const post = useRef((message: PreviewMessage): void => {
    latest.current.frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  });
  const sendContent = useRef((): void => {
    const sent = JSON.parse(latest.current.content) as PreviewContent;
    post.current({ type: PREVIEW_CONTENT, content: sent });
  });
  const sendPanel = useRef((): void => {
    const now = latest.current.panel;
    post.current({ type: PREVIEW_PANEL, on: Boolean(now), show: now?.show.part });
  });

  useEffect(() => {
    const frames = createFrameThrottle(() => sendContent.current(), {
      request: (run) => window.requestAnimationFrame(run),
      cancel: (id) => window.cancelAnimationFrame(id),
    });
    throttle.current = frames;
    const onMessage = (event: MessageEvent<unknown>): void => {
      const message = readPreviewMessage(event, frameRef.current?.contentWindow);
      if (message?.type === PREVIEW_DRAWN) {
        // The part could not be scrolled to before the card was there.
        if (latest.current.panel) sendPanel.current();
        return latest.current.onDrawn(latest.current.src);
      }
      if (message?.type === PREVIEW_PART) {
        const part = readCardPart(message.part);
        if (part) latest.current.panel?.onPart(part);
        return;
      }
      if (message?.type !== PREVIEW_READY) return;
      sendPanel.current();
      sendContent.current();
      queue.ready();
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      frames.cancel();
    };
  }, [frameRef, queue]);

  useEffect(() => throttle.current?.schedule(), [content]);
  useEffect(() => sendPanel.current(), [panelOn, showId]);

  useEffect(() => {
    if (endId === undefined || endId === seenEnd.current) return;
    seenEnd.current = endId;
    // Also replaces a play still waiting for the page.
    queue.request(() => post.current({ type: PREVIEW_END }));
  }, [endId, queue]);

  // A frame opened after a request does not replay it.
  useEffect(() => {
    if (playId === undefined || playId === seenPlay.current) return;
    seenPlay.current = playId;
    queue.request(() => {
      const now = latest.current;
      post.current({
        type: PREVIEW_PLAY,
        theme: (JSON.parse(now.content) as PreviewContent).theme,
        play: playId,
        height: now.visibleHeight(),
      });
    });
  }, [playId, queue]);
}
