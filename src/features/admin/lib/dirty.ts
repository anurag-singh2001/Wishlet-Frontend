import type { Branding } from "@/features/site-config/types";
import type { CatalogOccasion, CatalogUpdate } from "../types";
import { dateOnly } from "./catalog";

/** The body a catalog save sends; array position is the order. */
export function toCatalogUpdate(occasions: CatalogOccasion[]): CatalogUpdate {
  return {
    occasions: occasions.map((o, order) => {
      const core = o.kind === "core"; // core occasions cannot have dates
      return {
        id: o.id,
        label: o.label,
        tint: o.tint,
        enabled: o.enabled,
        order,
        festiveLook: o.festiveLook,
        startsAt: core ? null : o.startsAt,
        endsAt: core ? null : o.endsAt,
        badge: o.badge,
      };
    }),
  };
}

/** Dates compare as shown, so picking the old date again counts as no change. */
export function catalogChanged(draft: CatalogOccasion[], saved: CatalogOccasion[]): boolean {
  const shown = (list: CatalogOccasion[]): string =>
    JSON.stringify(
      toCatalogUpdate(list).occasions.map((o) => ({
        ...o,
        startsAt: dateOnly(o.startsAt),
        endsAt: dateOnly(o.endsAt),
      })),
    );
  return shown(draft) !== shown(saved);
}

/** Colour pickers return lower case, so colours compare without case. */
export function brandingChanged(draft: Branding, saved: Branding): boolean {
  const shown = (b: Branding): string =>
    JSON.stringify([
      b.appName,
      b.logoUrl,
      b.logoPublicId,
      b.faviconUrl,
      [b.colors.primary, b.colors.accent, b.colors.bg].map((c) => c.toLowerCase()),
      [b.banner.enabled, b.banner.text, b.banner.link],
      b.feedbackUrl,
    ]);
  return shown(draft) !== shown(saved);
}
