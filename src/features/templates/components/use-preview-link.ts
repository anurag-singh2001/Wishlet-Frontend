import { useEffect, useRef, useState, type RefObject } from "react";
import { createPlayQueue } from "./play-queue";
import {
  PREVIEW_CONTENT,
  PREVIEW_DRAWN,
  PREVIEW_PLAY,
  PREVIEW_READY,
  readPreviewMessage,
  type PreviewContent,
} from "./preview-messages";

interface PreviewLinkOptions {
  frameRef: RefObject<HTMLIFrameElement | null>;
  src: string;
  /** The words and look, as the JSON of a `PreviewContent`. */
  content: string;
  playId?: number;
  visibleHeight: () => number | undefined;
  /** The page at `src` has put its card on the screen. */
  onDrawn: (src: string) => void;
}

/** Sends the words, the look and play requests to the preview page. */
export function usePreviewLink(options: PreviewLinkOptions): void {
  const { frameRef, src, content, playId } = options;
  const latest = useRef(options);
  const seenPlay = useRef(playId);
  const [queue] = useState(createPlayQueue);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => queue.reset(), [src, queue]);

  useEffect(() => {
    const send = (): void => {
      const message = { type: PREVIEW_CONTENT, content: JSON.parse(content) as PreviewContent };
      frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
    };
    const onMessage = (event: MessageEvent<unknown>): void => {
      const message = readPreviewMessage(event, frameRef.current?.contentWindow);
      if (message?.type === PREVIEW_DRAWN) return latest.current.onDrawn(latest.current.src);
      if (message?.type !== PREVIEW_READY) return;
      send();
      queue.ready();
    };
    send();
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [content, frameRef, queue]);

  // A frame opened after a request does not replay it.
  useEffect(() => {
    if (playId === undefined || playId === seenPlay.current) return;
    seenPlay.current = playId;
    queue.request(() => {
      const now = latest.current;
      const message = {
        type: PREVIEW_PLAY,
        theme: (JSON.parse(now.content) as PreviewContent).theme,
        play: playId,
        height: now.visibleHeight(),
      };
      now.frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
    });
  }, [playId, queue]);
}
