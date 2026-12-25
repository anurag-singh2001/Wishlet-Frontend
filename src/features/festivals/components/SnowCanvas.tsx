"use client";

import { useEffect, useRef } from "react";
import { startSnow, type SnowControls } from "../lib/snow";

const PHONE_FLAKES = 70;
const WIDE_FLAKES = 170;

interface SnowCanvasProps {
  /** Change to whip the snow up (e.g. a counter raised on each shake). */
  gust?: number;
  className?: string;
}

/** Falling snow filling its nearest positioned parent. Purely decorative. */
export function SnowCanvas({ gust = 0, className = "" }: SnowCanvasProps): React.JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null);
  const snow = useRef<SnowControls | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const controls = startSnow(ref.current, window.innerWidth < 768 ? PHONE_FLAKES : WIDE_FLAKES);
    snow.current = controls;
    return () => controls.stop();
  }, []);

  useEffect(() => {
    if (gust > 0) snow.current?.gust();
  }, [gust]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
