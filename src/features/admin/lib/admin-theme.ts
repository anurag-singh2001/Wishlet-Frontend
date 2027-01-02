import type { CSSProperties } from "react";
import { DEFAULT_BRANDING } from "@/features/site-config/lib/branding-defaults";
import { mix } from "@/features/site-config/lib/theme";
import type { Branding } from "@/features/site-config/types";

/**
 * The normal brand colours, set on the colour tokens themselves so a live festival's
 * colours on <html> do not reach the admin.
 */
export function adminColors(branding: Branding): CSSProperties {
  const pick = (value: string, fallback: string): string =>
    /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  const d = DEFAULT_BRANDING.colors;
  const primary = pick(branding.colors.primary, d.primary);
  const standard = primary.toLowerCase() === d.primary.toLowerCase();
  return {
    "--color-brand": primary,
    "--color-brand-hover": standard ? "#4338ca" : mix(primary, 0, 0.15),
    "--color-brand-deep": standard ? "#3730a3" : mix(primary, 0, 0.35),
    "--color-brand-soft": standard ? "#eef0ff" : mix(primary, 255, 0.92),
    "--color-sunshine": pick(branding.colors.accent, d.accent),
    "--color-ground": pick(branding.colors.bg, d.bg),
  } as CSSProperties;
}
