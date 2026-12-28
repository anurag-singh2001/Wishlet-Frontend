"use client";

import { ConfettiCap } from "./ConfettiCap";
import { useFestivalScene } from "./FestivalProvider";
import { SnowCap } from "./SnowCap";

interface SceneCapProps {
  /** Picks a shape so neighbours differ. */
  variant?: number;
  /** Depth of the settled snow in px. */
  height?: number;
  /** Secondary elements: snow settles here, but confetti is kept for the main button. */
  snowOnly?: boolean;
}

/**
 * What the live festival leaves on the top edge of buttons and cards: snow or confetti.
 * Renders nothing without an illustrated festival.
 */
export function SceneCap({
  variant = 0,
  height = 18,
  snowOnly = false,
}: SceneCapProps): React.JSX.Element | null {
  const effect = useFestivalScene()?.effect;
  if (effect === "snow") return <SnowCap variant={variant} height={height} />;
  if (effect === "fireworks" && !snowOnly) return <ConfettiCap variant={variant} />;
  return null;
}
