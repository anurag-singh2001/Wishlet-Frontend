interface FrameScheduler {
  request: (run: () => void) => number;
  cancel: (id: number) => void;
}

export interface FrameThrottle {
  /** Runs `send` on the next animation frame; calls made before then share that run. */
  schedule: () => void;
  cancel: () => void;
}

/** At most one send per frame. `send` reads the newest value, so the last one always arrives. */
export function createFrameThrottle(send: () => void, frames: FrameScheduler): FrameThrottle {
  let waiting: number | null = null;
  return {
    schedule: () => {
      if (waiting !== null) return;
      waiting = frames.request(() => {
        waiting = null;
        send();
      });
    },
    cancel: () => {
      if (waiting !== null) frames.cancel(waiting);
      waiting = null;
    },
  };
}
