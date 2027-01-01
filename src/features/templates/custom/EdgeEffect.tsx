"use client";
import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Petal, Star } from "../kit/decor";
import type { ThemeColours } from "./colours";
import { AMOUNT_SCALE } from "./sizes";
import type { EffectId, Level } from "./theme";

const COUNT: Record<Exclude<EffectId, "none">, number> = {
  confetti: 26,
  petals: 14,
  hearts: 12,
  sparkles: 16,
  snow: 24,
};

/** Deterministic pseudo-random in [0,1), so server and browser render the same. */
function rand(i: number, k: number): number {
  const x = Math.sin((i + 1) * 12.9898 + (k + 1) * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function Shape({
  effect,
  size,
  color,
}: {
  effect: EffectId;
  size: number;
  color: string;
}): React.JSX.Element {
  if (effect === "petals") return <Petal size={size} color={color} />;
  if (effect === "hearts") return <Heart size={size * 1.3} color={color} />;
  if (effect === "sparkles") return <Star size={size} color={color} />;
  const round = effect === "snow";
  return (
    <span
      className={`block ${round ? "rounded-full" : "rounded-[2px]"}`}
      style={{ width: size * 0.7, height: size * (round ? 0.7 : 0.45), backgroundColor: color }}
    />
  );
}

interface EdgeEffectProps {
  effect: EffectId;
  colours: ThemeColours;
  amount: Level;
  /** Text starts at the left edge, so the pieces on that side stay closer to it. */
  leftText: boolean;
}

/** The chosen effect, kept to the left and right edges so it never covers the words. */
export function EdgeEffect({
  effect,
  colours,
  amount,
  leftText,
}: EdgeEffectProps): React.JSX.Element | null {
  const reduce = useReducedMotion();
  if (reduce || effect === "none") return null;
  // White snow would vanish on a light card.
  const { accent, soft, dark } = colours;
  const colors = effect === "snow" ? [dark ? "#FFFFFF" : soft] : [accent, soft, soft];
  if (effect === "confetti") colors.push(dark ? "#FFFFFF" : "#F5B700", "#EF6F6C");

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <div className="sticky top-0 h-dvh overflow-hidden">
        {Array.from({ length: Math.round(COUNT[effect] * AMOUNT_SCALE[amount]) }, (_, i) => {
          const tight = leftText && i % 2 === 0;
          const side = rand(i, 0) * (tight ? 2 : 6);
          const place: React.CSSProperties =
            i % 2 === 0 ? { left: `${side.toFixed(2)}%` } : { right: `${side.toFixed(2)}%` };
          const size = Math.round(10 + rand(i, 1) * 10);
          const seconds = 9 + rand(i, 2) * 7;
          const shape = <Shape effect={effect} size={size} color={colors[i % colors.length]} />;
          if (effect === "sparkles") {
            return (
              <motion.div
                key={i}
                className="absolute"
                style={{ ...place, top: `${(rand(i, 3) * 94).toFixed(2)}%` }}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0, 0.9, 0], scale: [0.4, 1, 0.4] }}
                transition={{
                  duration: 2.4 + rand(i, 2) * 2,
                  repeat: Infinity,
                  delay: rand(i, 4) * 3,
                }}
              >
                {shape}
              </motion.div>
            );
          }
          const up = effect === "hearts";
          const drift = tight ? 0 : (rand(i, 5) - 0.5) * 24;
          return (
            <motion.div
              key={i}
              className="absolute top-0"
              style={{ ...place, opacity: 0.85 }}
              initial={{ y: up ? "105dvh" : "-8dvh" }}
              animate={{
                y: up ? ["105dvh", "-8dvh"] : ["-8dvh", "105dvh"],
                x: [0, drift, 0, -drift, 0],
                rotate: up ? [0, 12, 0, -12, 0] : [0, rand(i, 6) * 540 - 270],
              }}
              // A negative delay starts each piece mid-flight, so the screen is never empty.
              transition={{
                duration: seconds,
                repeat: Infinity,
                ease: "linear",
                delay: -rand(i, 4) * seconds,
              }}
            >
              {shape}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
