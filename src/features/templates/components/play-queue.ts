export interface PlayQueue {
  /** The page in the frame is listening. */
  ready: () => void;
  /** The frame is loading another page. */
  reset: () => void;
  /** `send` runs now, or once the page is listening. */
  request: (send: () => void) => void;
}

/** Holds a play request until the frame can take it, and delivers only the last one, once. */
export function createPlayQueue(): PlayQueue {
  let listening = false;
  let pending: (() => void) | null = null;
  const flush = (): void => {
    if (!listening || !pending) return;
    const send = pending;
    pending = null;
    send();
  };
  return {
    ready: () => {
      listening = true;
      flush();
    },
    reset: () => {
      listening = false;
    },
    request: (send) => {
      pending = send;
      flush();
    },
  };
}
