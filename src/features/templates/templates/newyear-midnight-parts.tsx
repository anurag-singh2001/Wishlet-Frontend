"use client";
import React from "react";
import { motion } from "framer-motion";

// Deterministic champagne bubbles (no Math.random, so server and client markup match).
const BUBBLES = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 41) % 100,
  size: 4 + (i % 5) * 2,
  dur: 7 + (i % 4) * 2,
  delay: (i * 0.9) % 7,
}));

/** Golden bubbles rising from the bottom edge; a static scatter under reduced motion. */
export function Bubbles({ reduced }: { reduced: boolean }): React.JSX.Element {
  return (
    <>
      {BUBBLES.map((b, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full border border-[#f5d77a]/60 bg-[#f5d77a]/10"
          style={{
            left: `${b.x}%`,
            width: b.size,
            height: b.size,
            ...(reduced ? { top: `${(i * 47) % 100}%` } : { bottom: -12 }),
          }}
          animate={reduced ? undefined : { y: ["0vh", "-105vh"], opacity: [0, 0.9, 0] }}
          transition={{ duration: b.dur, repeat: Infinity, ease: "easeOut", delay: b.delay }}
        />
      ))}
    </>
  );
}

/** Two champagne flutes clinking, with a little spark where they meet. */
export function Flutes({ size }: { size: number }): React.JSX.Element {
  const glass = (
    <>
      <path d="M-11 0 h22 l-3 30 a8 8 0 0 1 -16 0 z" fill="#f5d77a" fillOpacity="0.9" />
      <path d="M-11 0 h22 l-1 10 h-20 z" fill="#fff" fillOpacity="0.85" />
      <path d="M0 38 v26 M-10 64 h20" stroke="#f5d77a" strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 120 100" aria-hidden="true">
      <g transform="translate(42 26) rotate(-14)">{glass}</g>
      <g transform="translate(78 26) rotate(14)">{glass}</g>
      <path
        d="M60 4v8M54 8l3 3M66 8l-3 3"
        stroke="#FF4F8B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
