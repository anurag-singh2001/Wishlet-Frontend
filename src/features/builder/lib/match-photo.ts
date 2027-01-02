import type { CustomTheme } from "@/features/templates/custom/theme";
import type { PhotoColour } from "./photo-colour";

interface Now {
  /** The photo on the card; null once it is removed. */
  file: Blob | null;
  theme: CustomTheme;
}

/** The theme to use for a colour that was read from `read`; null if that photo is gone. */
export function matchedTheme(read: Blob, colour: PhotoColour, now: Now): CustomTheme | null {
  return now.file === read ? { ...now.theme, ...colour, palette: "own" } : null;
}
