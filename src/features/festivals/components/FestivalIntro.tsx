"use client";

import { motion } from "framer-motion";
import { ConfettiBurst } from "@/features/templates/components/animations/ConfettiBurst";
import type { FestivalPack } from "../types";
import { FestivalMark } from "./FestivalMark";
import { FireworksCanvas } from "./FireworksCanvas";
import { MidnightClock } from "./MidnightClock";
import { SnowCanvas } from "./SnowCanvas";

/** How long the festive app intro stays up. */
export const FESTIVAL_INTRO_MS = 2400;

const POP = {
  initial: { scale: 0.4, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  transition: { duration: 0.5, ease: "easeOut" },
} as const;

/** What the Android app opens with while a festival is live. Fills its positioned parent. */
export function FestivalIntro({ pack }: { pack: FestivalPack }): React.JSX.Element {
  const { colors, scene, hero } = pack;
  const midnight = scene?.effect === "fireworks";
  // The pines are dark green, so the winter sky lightens behind them.
  const horizon = scene?.effect === "snow" ? "#5E928C" : colors.heroTo;
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden pb-[12vh] text-white"
      style={{
        background: `linear-gradient(${colors.heroFrom}, ${colors.heroTo} 60%, ${horizon})`,
      }}
    >
      {midnight && <FireworksCanvas bursts={3} className="left-0 top-[3vh] h-[33vh] w-full" />}
      {scene?.effect === "snow" && <SnowCanvas />}
      {scene && (
        <motion.div
          className="absolute inset-x-0 bottom-0 h-[24vh] bg-cover bg-bottom"
          style={{ backgroundImage: `url(${scene.treeline})` }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      )}
      <motion.div className="relative" {...POP}>
        {midnight ? <MidnightClock size={148} /> : <FestivalMark size={128} onDark />}
      </motion.div>
      <motion.p
        className="relative mt-6 text-center"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.4, ease: "easeOut" }}
      >
        <span className="block font-display text-5xl font-extrabold tracking-tight">Wishlet</span>
        <span className="mt-2 block text-lg font-bold" style={{ color: colors.accent }}>
          {hero.eyebrow}
        </span>
      </motion.p>
      {scene?.effect !== "snow" && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.01 }}
        >
          <ConfettiBurst
            count={40}
            colors={[colors.accent, "#FF5C8A", "#5CC8F2", "#FFFFFF"]}
            origin={{ x: 50, y: 40 }}
            spread={240}
          />
        </motion.div>
      )}
    </div>
  );
}
