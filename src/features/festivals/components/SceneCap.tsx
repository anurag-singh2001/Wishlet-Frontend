"use client";

import { ConfettiCap } from "./ConfettiCap";
import { useFestivalScene } from "./FestivalProvider";
import { SnowCap } from "./SnowCap";

interface SceneCapProps {
  /** Picks a shape so neighbours differ. */
  variant?: number;
  /** Depth of the settled snow in px; larger caps also get larger confetti. */
  height?: number;
}

/**
 * What the live festival leaves on the top edge of buttons and cards: snow or confetti.
 * Renders nothing without an illustrated festival.
 */
export function SceneCap({ variant = 0, height = 18 }: SceneCapProps): React.JSX.Element | null {
  const effect = useFestivalScene()?.effect;
  if (effect === "snow") return <SnowCap variant={variant} height={height} />;
  if (effect === "fireworks") {
    return <ConfettiCap variant={variant} scale={height < 16 ? 0.75 : height > 24 ? 1.15 : 1} />;
  }
  return null;
}
