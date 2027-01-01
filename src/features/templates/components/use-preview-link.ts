import { useEffect, useRef, useState, type RefObject } from "react";
import { createPlayQueue } from "./play-queue";
import { PREVIEW_PLAY, PREVIEW_READY, PREVIEW_THEME, readPreviewMessage } from "./preview-messages";

interface PreviewLinkOptions {
  frameRef: RefObject<HTMLIFrameElement | null>;
  src: string;
  /** The look as JSON, or empty. */
  theme: string;
  playId?: number;
  visibleHeight: () => number | undefined;
}

/** Sends new looks and play requests to the preview page. */
export function usePreviewLink(options: PreviewLinkOptions): void {
  const { frameRef, src, theme, playId } = options;
  const latest = useRef(options);
  const seenPlay = useRef(playId);
  const [queue] = useState(createPlayQueue);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => queue.reset(), [src, queue]);

  useEffect(() => {
    const send = (): void => {
      if (!theme) return;
      const message = { type: PREVIEW_THEME, theme: JSON.parse(theme) as unknown };
      frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
    };
    const onMessage = (event: MessageEvent<unknown>): void => {
      const message = readPreviewMessage(event, frameRef.current?.contentWindow);
      if (message?.type !== PREVIEW_READY) return;
      send();
      queue.ready();
    };
    send();
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [theme, frameRef, queue]);

  // A frame opened after a request does not replay it.
  useEffect(() => {
    if (playId === undefined || playId === seenPlay.current) return;
    seenPlay.current = playId;
    queue.request(() => {
      const now = latest.current;
      const message = {
        type: PREVIEW_PLAY,
        theme: JSON.parse(now.theme) as unknown,
        play: playId,
        height: now.visibleHeight(),
      };
      now.frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
    });
  }, [playId, queue]);
}
