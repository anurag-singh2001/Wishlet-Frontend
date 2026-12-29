"use client";

import { motion } from "framer-motion";

const TICKS = Array.from({ length: 12 }, (_, i) => i * 30);

/** One clock hand that sweeps up to twelve. The clear circle keeps its pivot at the centre. */
function Hand({ from, d, width }: { from: number; d: string; width: number }): React.JSX.Element {
  return (
    <motion.g
      initial={{ rotate: from }}
      animate={{ rotate: 0 }}
      transition={{ duration: 0.95, ease: [0.5, 0, 0.3, 1] }}
    >
      <circle cx="60" cy="60" r="46" fill="transparent" />
      <path d={d} stroke="#F2C75C" strokeWidth={width} strokeLinecap="round" />
    </motion.g>
  );
}

/** Gold clock striking midnight. */
export function MidnightClock({ size }: { size: number }): React.JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="55" fill="#26307F" stroke="#F2C75C" strokeWidth="7" />
      {TICKS.map((a) => (
        <path
          key={a}
          d={a % 90 === 0 ? "M60 14V23" : "M60 14V19"}
          transform={`rotate(${a} 60 60)`}
          stroke="#FFE9B8"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <Hand from={-25} d="M60 60V38" width={6} />
      <Hand from={-300} d="M60 60V27" width={4} />
      <circle cx="60" cy="60" r="5" fill="#FF5C8A" />
    </svg>
  );
}
