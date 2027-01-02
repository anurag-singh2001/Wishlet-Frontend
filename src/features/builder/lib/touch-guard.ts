/** Sideways travel that shows a finger means to move the slider, not scroll the page. */
const DRAG_PX = 6;

export interface TouchGuard {
  /** A finger is on the slider. */
  down: (x: number, y: number) => void;
  /** The value to use now, or null to wait. */
  input: (value: number) => number | null;
  /** The held value, once the finger is clearly dragging. */
  move: (x: number, y: number) => number | null;
  /** The held value of a tap. */
  up: () => number | null;
  /** The page scrolled: the slider keeps its old value. */
  cancel: () => void;
}

/**
 * Some browsers move a slider as soon as it is touched, even when the finger then scrolls the
 * page. A touched value is held until it is clear which of the two is happening.
 */
export function createTouchGuard(): TouchGuard {
  let start: { x: number; y: number } | null = null;
  let held: number | null = null;
  const release = (): number | null => {
    const value = held;
    held = null;
    start = null;
    return value;
  };
  return {
    down: (x, y) => {
      start = { x, y };
      held = null;
    },
    input: (value) => {
      if (!start) return value;
      held = value;
      return null;
    },
    move: (x, y) => {
      if (!start) return null;
      const across = Math.abs(x - start.x);
      return across > DRAG_PX && across > Math.abs(y - start.y) ? release() : null;
    },
    up: release,
    cancel: () => {
      release();
    },
  };
}
