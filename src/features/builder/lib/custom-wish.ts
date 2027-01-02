import {
  CUSTOM_OCCASION,
  DEFAULT_THEME,
  MOOD_IDS,
  toSafeTheme,
  type CustomTheme,
  type Level,
  type MoodId,
} from "@/features/templates/custom/theme";
import type { BuilderState, BuilderTheme } from "../types";
import { PANEL_MOODS } from "./panel-moods";
import { SURPRISE_LOOKS } from "./surprise-looks";

/** How often "Surprise me" mixes its own colour instead of taking a ready set. */
const OWN_COLOUR_CHANCE = 0.35;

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
export function newCustomTheme(): BuilderTheme {
  return { ...DEFAULT_THEME, ...PANEL_MOODS.calm, occasionName: "", baseLook: BASE_START };
}

/** The `baseLook` of a wish no quick choice has set. */
const BASE_START = "start";

export function isBaseLook(value: unknown): value is string {
  return value === BASE_START || QUICK_CHOICES.some((c) => c.id === value);
}

const quickChoiceFor = (occasionName: string): QuickChoice | undefined => {
  const name = occasionName.trim().toLowerCase();
  return QUICK_CHOICES.find((c) => c.label.toLowerCase() === name);
};

/**
 * The starting look that was applied. Drafts from before `baseLook` was kept go by the name,
 * as the builder did then.
 */
function baseChoice(theme: BuilderTheme): QuickChoice | undefined {
  if (theme.baseLook === undefined) return quickChoiceFor(theme.occasionName);
  return QUICK_CHOICES.find((c) => c.id === theme.baseLook);
}

/** "Start again": the look the wish started with. The words the user typed stay. */
export function startLook(theme: BuilderTheme): BuilderTheme {
  const choice = baseChoice(theme);
  return {
    ...newCustomTheme(),
    ...(choice && PANEL_MOODS[choice.mood]),
    baseLook: choice?.id ?? BASE_START,
    occasionName: theme.occasionName,
    title: theme.title,
    closing: theme.closing,
    ...(theme.closingText !== undefined && { closingText: theme.closingText }),
  };
}

/** Headings nobody typed. */
export const STARTER_TITLES = [DEFAULT_THEME.title, ...QUICK_CHOICES.map((c) => c.title)];

/** Fills in a quick choice. A heading the user typed is kept, and so is a look they changed. */
export function applyQuickChoice(theme: BuilderTheme, choice: QuickChoice): BuilderTheme {
  const untouched = STARTER_TITLES.includes(theme.title);
  return {
    ...theme,
    ...(untouched && currentMood(theme) && { ...PANEL_MOODS[choice.mood], baseLook: choice.id }),
    title: untouched ? choice.title : theme.title,
    occasionName: choice.label,
  };
}

/** For analytics: which quick choice was used, never the typed text. */
export function quickChoiceId(occasionName: string): string {
  return quickChoiceFor(occasionName)?.id ?? "other";
}

/** The mood whose choices all match, if any. */
export function currentMood(theme: CustomTheme): MoodId | null {
  return (
    MOOD_IDS.find((id) => {
      const mood = PANEL_MOODS[id];
      return (Object.keys(mood) as (keyof typeof mood)[]).every((k) => mood[k] === theme[k]);
    }) ?? null
  );
}

/** A matching mix. The colours always change, and the words and sizes are never touched. */
export function surpriseLook(
  theme: BuilderTheme,
  random: () => number = Math.random,
): BuilderTheme {
  const pick = <T>(list: readonly T[]): T =>
    list[Math.min(list.length - 1, Math.floor(random() * list.length))];
  const whole = ([min, max]: readonly [number, number]): number =>
    min + Math.min(max - min, Math.floor(random() * (max - min + 1)));
  const fresh = SURPRISE_LOOKS.map((base) => ({
    ...base,
    palette: base.palette.filter((id) => id !== theme.palette),
  })).filter((base) => base.palette.length > 0);
  const base = pick(fresh);
  // Not twice running: "own" to "own" could look much the same.
  const own = random() < OWN_COLOUR_CHANCE && theme.palette !== "own";
  return {
    ...theme,
    palette: pick(base.palette),
    ...(own && {
      palette: "own" as const,
      hue: whole(base.hues) % 360,
      strength: whole([2, 5]) as Level,
      dark: base.dark,
    }),
    effect: pick(base.effect),
    font: pick(base.font),
    opening: pick(base.opening),
    sticker: pick(base.sticker),
    pattern: pick(base.pattern),
    photoShape: pick(base.photoShape),
    stickerPlace: pick(base.stickerPlace),
  };
}

/** The complete look of a custom wish; undefined for every other occasion. */
export function wishTheme(
  state: Pick<BuilderState, "occasion" | "theme">,
): CustomTheme | undefined {
  return state.occasion === CUSTOM_OCCASION ? toSafeTheme(state.theme) : undefined;
}
