"use client";

import { useEffect, useRef } from "react";
import { startFireworks } from "../lib/fireworks";

/** Fireworks filling the box set by `className` (absolutely positioned). Purely decorative. */
export function FireworksCanvas({
  bursts,
  className = "inset-0 h-full w-full",
}: {
  /** How many shells are in the sky at once. */
  bursts: number;
  className?: string;
}): React.JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? startFireworks(ref.current, bursts) : undefined), [bursts]);
  return (
    <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute ${className}`} />
  );
}
