import type { CustomTheme, ReadyPaletteId } from "./theme";

interface Palette {
  background: string;
  accent: string;
  text: string;
  /** Decoration only, never text: its contrast is too low. */
  soft: string;
}

/** The ready sets as designed. Draw with `themeColours`, which keeps the words readable. */
export const PALETTES: Record<ReadyPaletteId, Palette> = {
  sunset: { background: "#FFF1E6", accent: "#C2410C", text: "#4A1D0B", soft: "#F59E6C" },
  rose: { background: "#FFF0F3", accent: "#BE123C", text: "#4C0519", soft: "#FB8CA0" },
  midnight: { background: "#1B1B3A", accent: "#F2C75C", text: "#FFFFFF", soft: "#8E8BE0" },
  forest: { background: "#EAF5EC", accent: "#166534", text: "#12301C", soft: "#7DB98B" },
  sky: { background: "#E8F3FE", accent: "#1D4ED8", text: "#10233F", soft: "#7FB2F0" },
  lavender: { background: "#F3EEFF", accent: "#6D28D9", text: "#2E1065", soft: "#B79CF2" },
  gold: { background: "#14110B", accent: "#E9C46A", text: "#FFF7E0", soft: "#A98B45" },
  stone: { background: "#F1F3F6", accent: "#475569", text: "#1E293B", soft: "#A3AEBD" },
};

/** How much of the soft colour a pattern puts on the background. */
const PATTERN_MIX = 0.25;
/** The AmbientGlow at its strongest: blob opacity times layer opacity (see the template). */
const GLOW_MIX = { light: 0.6 * 0.4, dark: 0.6 * 0.3 };

export interface ThemeColours extends Palette {
  /** Background behind the words: light or dark. */
  dark: boolean;
  /** Solid colour of the background pattern. */
  pattern: string;
  /** The background where pattern and glow are strongest. */
  far: string;
}

export type ColourChoice = Pick<CustomTheme, "palette" | "hue" | "strength" | "dark" | "pattern">;

const channels = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const toHex = (values: number[]): string =>
  `#${values.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/** `amount` (0 to 1) of the way from one #RRGGBB colour to another. */
export function mix(from: string, to: string, amount: number): string {
  const end = channels(to);
  return toHex(channels(from).map((v, i) => v + (end[i] - v) * amount));
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function hsl(h: number, s: number, l: number): string {
  const [sat, light] = [s / 100, l / 100];
  const channel = (n: number): number => {
    const k = (n + h / 30) % 12;
    const a = sat * Math.min(light, 1 - light);
    return 255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return toHex([channel(0), channel(8), channel(4)]);
}

/** The colours of any hue; `strength` goes from soft to bold. */
function ownPalette({ hue, strength, dark }: ColourChoice): Palette {
  const q = [22, 40, 58, 75, 92][strength - 1];
  return dark
    ? {
        background: hsl(hue, q * 0.55, 13),
        accent: hsl(hue, q, 70),
        text: hsl(hue, 25, 97),
        soft: hsl(hue, q * 0.6, 50),
      }
    : {
        background: hsl(hue, q, 95),
        accent: hsl(hue, q, 40),
        text: hsl(hue, q * 0.6, 15),
        soft: hsl(hue, q * 0.9, 74),
      };
}

/**
 * Every drawing colour of a "Make your own" wish, for the page and the images. The accent and
 * text are darkened (or lightened) until they read on the plain background and on `far`.
 */
export function themeColours(theme: ColourChoice): ThemeColours {
  const own = theme.palette === "own";
  const base = theme.palette === "own" ? ownPalette(theme) : PALETTES[theme.palette];
  const dark = own ? theme.dark : theme.palette === "midnight" || theme.palette === "gold";
  const { background, soft } = base;
  const pattern = mix(background, soft, PATTERN_MIX);
  const behind = theme.pattern === "plain" ? background : pattern;
  const far = mix(behind, soft, dark ? GLOW_MIX.dark : GLOW_MIX.light);
  const end = dark ? "#FFFFFF" : "#000000";
  const fit = (colour: string, min: number): string => {
    let out = colour;
    for (let i = 0; i < 40; i++) {
      if (Math.min(contrast(out, background), contrast(out, far)) >= min) break;
      out = mix(out, end, 0.06);
    }
    return out;
  };
  // Ready sets change only when they would fail; mixed colours get some room to spare.
  const accent = fit(base.accent, own ? 4.6 : 4.5);
  const text = fit(base.text, own ? 7 : 4.5);
  return { background, accent, text, soft, dark, pattern, far };
}
