import type { AdminConfig, Catalog, CatalogOccasion } from "@/features/admin/types";
import type { SiteConfig } from "@/features/site-config/types";
import { TEMPLATES } from "./catalog";
import type { MockState, OccasionSetting } from "./state";

function status(o: OccasionSetting, now: number): CatalogOccasion["status"] {
  if (!o.enabled) return "off";
  if (o.kind === "core") return "live";
  if (o.startsAt && now < Date.parse(o.startsAt)) return "scheduled";
  if (o.endsAt && now > Date.parse(o.endsAt)) return "ended";
  return "live";
}

const byOrder = (a: { order: number }, b: { order: number }): number => a.order - b.order;

export function publicConfig(state: MockState): SiteConfig {
  const now = Date.now();
  const live = state.occasions.filter((o) => status(o, now) === "live").sort(byOrder);
  const visible = new Set(live.map((o) => o.id));
  const templates = [...state.templates].sort(byOrder).flatMap((s) => {
    const base = TEMPLATES.find((t) => t.id === s.id);
    if (!base || !visible.has(base.occasion)) return [];
    return [{ ...base, featured: s.featured, badge: s.badge }];
  });
  const start = (o: OccasionSetting): number => (o.startsAt ? Date.parse(o.startsAt) : -Infinity);
  const festivals = live.filter((o) => o.kind === "festival" && o.festiveLook);
  return {
    branding: state.branding,
    occasions: live.map(({ id, label, tint, kind, badge }) => ({ id, label, tint, kind, badge })),
    templates,
    activeFestival: festivals.sort((a, b) => start(b) - start(a))[0]?.id ?? null,
  };
}

export function adminCatalog(state: MockState): Catalog {
  const now = Date.now();
  return {
    occasions: state.occasions.map((o) => ({ ...o, status: status(o, now) })),
    templates: state.templates,
  };
}

export function adminConfig(state: MockState): AdminConfig {
  return { branding: state.branding, catalog: adminCatalog(state) };
}
