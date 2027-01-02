import type { CustomTheme, MoodId, ThemeLook } from "@/features/templates/custom/theme";

/** What a mood in the tweaks panel sets. */
export type PanelMood = ThemeLook & Pick<CustomTheme, "pattern" | "photoShape">;

const mood = (
  [palette, effect, font]: [PanelMood["palette"], PanelMood["effect"], PanelMood["font"]],
  opening: PanelMood["opening"],
  sticker: PanelMood["sticker"],
  pattern: PanelMood["pattern"],
  photoShape: PanelMood["photoShape"],
): PanelMood => ({ palette, effect, font, opening, sticker, pattern, photoShape });

export const PANEL_MOODS: Record<MoodId, PanelMood> = {
  romantic: mood(["rose", "petals", "fancy"], "envelope", "heart", "plain", "circle"),
  party: mood(["sky", "confetti", "modern"], "tap", "balloon", "dots", "square"),
  elegant: mood(["gold", "sparkles", "classic"], "envelope", "star", "plain", "arch"),
  cute: mood(["lavender", "hearts", "friendly"], "tap", "paw", "stars", "polaroid"),
  calm: mood(["sunset", "petals", "handwritten"], "envelope", "flower", "floral", "square"),
  festive: mood(["midnight", "confetti", "bold"], "tap", "diya", "rangoli", "arch"),
};
