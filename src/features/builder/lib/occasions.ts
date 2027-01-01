import { templateRegistry } from "@/features/templates/registry";
import { CUSTOM_OCCASION } from "@/features/templates/custom/theme";
import type { ApiTemplate } from "../types";

export interface OccasionInfo {
  id: string;
  label: string;
  tint: string;
  /** Festivals keep their capital in sentences ("Pick a Diwali design"). */
  properNoun?: boolean;
  /** Festivals default the builder to "Many people". Known before the API config loads. */
  kind?: "core" | "festival";
}

export const OCCASIONS: OccasionInfo[] = [
  { id: "diwali", label: "Diwali", tint: "#FFF0D6", properNoun: true, kind: "festival" },
  { id: "christmas", label: "Christmas", tint: "#FBE7EA", properNoun: true, kind: "festival" },
  { id: "newyear", label: "New Year", tint: "#ECEBFA", properNoun: true, kind: "festival" },
  { id: "birthday", label: "Birthday", tint: "#FFF1EC" },
  { id: "anniversary", label: "Anniversary", tint: "#FDEBF3" },
  { id: "thank-you", label: "Thank you", tint: "#EAF7EF" },
  { id: "congratulations", label: "Congratulations", tint: "#FFF6DC" },
  { id: "sorry", label: "Sorry", tint: "#ECEFFB" },
];

/** `custom` is not in OCCASIONS on purpose: that list is also the fallback before release. */
export function occasionLabel(id: string | undefined): string {
  if (id === CUSTOM_OCCASION) return "Make your own";
  return OCCASIONS.find((o) => o.id === id)?.label ?? "";
}

/** Puts "Make your own" at the top, or just under the live festival. */
export function withCustomFirst<T extends { id: string }>(list: T[], festival: string | null): T[] {
  const custom = list.find((o) => o.id === CUSTOM_OCCASION);
  if (!custom) return list;
  const live = list.filter((o) => o.id === festival);
  return [...live, custom, ...list.filter((o) => o !== custom && !live.includes(o))];
}

/** Local fallback so the gallery works even if the templates API is down. */
export const DEFAULT_TEMPLATES: ApiTemplate[] = Object.values(templateRegistry).map((t) => ({
  id: t.id,
  name: t.name,
  occasion: t.occasion,
  description: t.description,
}));

export function templatesFor(templates: ApiTemplate[], occasion: string): ApiTemplate[] {
  return templates.filter((t) => t.occasion === occasion && templateRegistry[t.id]);
}

export function templateName(id: string | undefined): string {
  return (id && templateRegistry[id]?.name) || "";
}
