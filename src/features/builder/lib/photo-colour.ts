import type { Level } from "@/features/templates/custom/theme";

export interface PhotoColour {
  hue: number;
  strength: Level;
}

/** Used when a photo has no colour to speak of. */
const GREY_HUE = 220;
const BINS = 24;

/** The main colour of RGBA pixels. See-through and grey pixels do not count. */
export function photoColour(pixels: ArrayLike<number>): PhotoColour {
  const bins = new Array<number>(BINS).fill(0);
  let saturation = 0;
  let counted = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const [r, g, b, a] = [pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]];
    const max = Math.max(r, g, b);
    const spread = max - Math.min(r, g, b);
    if (a < 128 || spread < 18) continue;
    const turn =
      max === r ? ((g - b) / spread) % 6 : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
    const hue = (turn * 60 + 360) % 360;
    bins[Math.floor(hue / (360 / BINS))] += spread;
    saturation += spread / max;
    counted += 1;
  }
  const hue = counted ? bins.indexOf(Math.max(...bins)) * (360 / BINS) + 7 : GREY_HUE;
  // A few coloured specks in a grey photo give only a soft tint.
  const strength =
    counted > 80 ? Math.max(2, Math.min(5, Math.round((saturation / counted) * 5))) : 1;
  return { hue, strength: strength as Level };
}
