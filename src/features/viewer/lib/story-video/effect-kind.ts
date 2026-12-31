import type { EffectId } from "@/features/templates/custom/theme";
import { kindForOccasion, type ParticleKind } from "./particles";

const EFFECT_KINDS: Record<EffectId, ParticleKind> = {
  confetti: "confetti",
  petals: "petals",
  hearts: "hearts",
  sparkles: "sparkles",
  snow: "snow",
  none: "none",
};

export interface ParticleChoice {
  kind: ParticleKind;
  /** "Make your own" wishes use colours that show on light and dark cards. */
  custom: boolean;
}

/** `effect` is the `x-wishlet-effect` header, which only custom wishes send. */
export function particleChoice(effect: string | null, occasion: string): ParticleChoice {
  if (effect && Object.hasOwn(EFFECT_KINDS, effect)) {
    return { kind: EFFECT_KINDS[effect as EffectId], custom: true };
  }
  return { kind: kindForOccasion(occasion), custom: false };
}
