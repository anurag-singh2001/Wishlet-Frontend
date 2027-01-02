import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { nextIndex } from "../../lib/chart";

interface Roving {
  active: number | null;
  setActive: (index: number) => void;
  /** Spread on each item: one tab stop for the whole chart, arrows move inside it. */
  item: (index: number) => {
    ref: (el: HTMLButtonElement | null) => void;
    tabIndex: number;
    onFocus: () => void;
    onClick: () => void;
    onKeyDown: (e: KeyboardEvent) => void;
  };
}

export function useRoving(count: number, columns = 0, start = 0): Roving {
  const [active, setActive] = useState<number | null>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const current = active !== null && active < count ? active : null;
  return {
    active: current,
    setActive,
    item: (index) => ({
      ref: (el) => {
        items.current[index] = el;
      },
      tabIndex: index === (current ?? start) ? 0 : -1,
      onFocus: () => setActive(index),
      onClick: () => setActive(index),
      onKeyDown: (e) => {
        const next = nextIndex(e.key, index, count, columns);
        if (next === null) return;
        e.preventDefault();
        items.current[next]?.focus();
      },
    }),
  };
}
