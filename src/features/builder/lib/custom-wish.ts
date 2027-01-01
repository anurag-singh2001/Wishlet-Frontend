import {
  CUSTOM_OCCASION,
  DEFAULT_THEME,
  MOOD_IDS,
  MOODS,
  toSafeTheme,
  type CustomTheme,
  type MoodId,
} from "@/features/templates/custom/theme";
import type { BuilderState } from "../types";
import { SURPRISE_LOOKS } from "./surprise-looks";

export interface QuickChoice {
  id: string;
  label: string;
  /** Heading and look to start from. */
  title: string;
  mood: MoodId;
}

export const QUICK_CHOICES: QuickChoice[] = [
  { id: "farewell", label: "Farewell", title: "We will miss you", mood: "calm" },
  { id: "wedding", label: "Wedding", title: "Happily ever after", mood: "romantic" },
  { id: "baby-shower", label: "Baby shower", title: "A little one is coming", mood: "cute" },
  { id: "holi", label: "Holi", title: "Happy Holi", mood: "party" },
  { id: "housewarming", label: "Housewarming", title: "Happy new home", mood: "elegant" },
  { id: "just-because", label: "Just because", title: "Thinking of you", mood: "calm" },
];

/** A fresh look; the name is empty so the field shows its placeholder. */
export function newCustomTheme(): CustomTheme {
  return { ...DEFAULT_THEME, occasionName: "" };
}

const STARTER_TITLES = [DEFAULT_THEME.title, ...QUICK_CHOICES.map((c) => c.title)];

/** Fills in a quick choice. A heading the user typed is kept, and so is a look they changed. */
export function applyQuickChoice(theme: CustomTheme, choice: QuickChoice): CustomTheme {
  const untouched = STARTER_TITLES.includes(theme.title);
  return {
    ...theme,
    ...(untouched && currentMood(theme) ? MOODS[choice.mood] : {}),
    title: untouched ? choice.title : theme.title,
    occasionName: choice.label,
  };
}

/** For analytics: which quick choice was used, never the typed text. */
export function quickChoiceId(occasionName: string): string {
  const name = occasionName.trim().toLowerCase();
  return QUICK_CHOICES.find((c) => c.label.toLowerCase() === name)?.id ?? "other";
}

/** The mood whose choices all match, if any. */
export function currentMood(theme: CustomTheme): MoodId | null {
  return (
    MOOD_IDS.find((id) => {
      const mood = MOODS[id];
      return (Object.keys(mood) as (keyof typeof mood)[]).every((k) => mood[k] === theme[k]);
    }) ?? null
  );
}

/** A matching mix. The colours always change, so the same look never comes twice in a row. */
export function surpriseLook(theme: CustomTheme, random: () => number = Math.random): CustomTheme {
  const pick = <T>(list: readonly T[]): T =>
    list[Math.min(list.length - 1, Math.floor(random() * list.length))];
  const fresh = SURPRISE_LOOKS.map((base) => ({
    ...base,
    palette: base.palette.filter((id) => id !== theme.palette),
  })).filter((base) => base.palette.length > 0);
  const base = pick(fresh);
  return {
    ...theme,
    palette: pick(base.palette),
    effect: pick(base.effect),
    font: pick(base.font),
    opening: pick(base.opening),
    sticker: pick(base.sticker),
  };
}

/** The complete look of a custom wish; undefined for every other occasion. */
export function wishTheme(
  state: Pick<BuilderState, "occasion" | "theme">,
): CustomTheme | undefined {
  return state.occasion === CUSTOM_OCCASION ? toSafeTheme(state.theme) : undefined;
}
