import type { CatalogOccasion, CatalogTemplate } from "@/features/admin/types";
import type { Branding } from "@/features/site-config/types";
import { DEFAULT_BRANDING } from "@/features/site-config/lib/branding-defaults";
import type { ApiWish, ReactionId } from "@/lib/api";
import { FESTIVALS, OCCASIONS, TEMPLATES, type FestivalId } from "./catalog";
import type { DataSet } from "./insights/visits";
import { seedWishes } from "./seed";

export const MOCK_TOKEN = "mock-token";
export const MOCK_EVENTS_KEY = "mock-events-key";
export const MOCK_USER = {
  id: "mock-user",
  name: "Mock User",
  email: "mock@example.com",
  avatarUrl: null,
};

export interface StoredWish extends ApiWish {
  ownerId: string | null;
  deleteToken: string;
  viewCount: number;
  /** voterId -> reaction */
  reactions: Map<string, ReactionId>;
}

export type OccasionSetting = Omit<CatalogOccasion, "status">;

export interface Upload {
  type: string;
  data: Buffer;
}

export interface MockState {
  branding: Branding;
  occasions: OccasionSetting[];
  templates: CatalogTemplate[];
  wishes: StoredWish[];
  uploads: Map<string, Upload>;
  blocked: Set<string>;
  /** Whether the mock user is an admin. */
  admin: boolean;
  /** Which made-up numbers the reports use. */
  insights: DataSet;
  /** Counting payloads received, oldest first. */
  events: unknown[];
}

const DAY_MS = 86_400_000;

export function setCustom(state: MockState, on: boolean): void {
  for (const o of state.occasions) if (o.id === "custom") o.enabled = on;
}

/** Makes one festival live (published, festive look, dates around now) and the others off. */
export function setFestival(state: MockState, festival: FestivalId | null): void {
  for (const o of state.occasions) {
    if (o.kind !== "festival") continue;
    const active = o.id === festival;
    o.enabled = active;
    o.festiveLook = active;
    o.startsAt = active ? new Date(Date.now() - DAY_MS).toISOString() : null;
    o.endsAt = active ? new Date(Date.now() + 7 * DAY_MS).toISOString() : null;
  }
}

/** "none" or "" means no festival; undefined for an unknown name. */
export function parseFestival(value: string): FestivalId | null | undefined {
  if (value === "" || value === "none") return null;
  return FESTIVALS.find((f) => f === value);
}

export function createState(): MockState {
  return {
    branding: structuredClone(DEFAULT_BRANDING),
    occasions: OCCASIONS.map((o, order) => ({
      ...o,
      // Core occasions are on, except `custom`, which starts hidden.
      enabled: o.kind === "core" && o.id !== "custom",
      order,
      festiveLook: false,
      startsAt: null,
      endsAt: null,
      badge: null,
    })),
    templates: TEMPLATES.map((t, order) => ({
      id: t.id,
      enabled: true,
      order,
      featured: false,
      badge: null,
    })),
    wishes: seedWishes(),
    uploads: new Map(),
    blocked: new Set(),
    admin: true,
    insights: "full",
    events: [],
  };
}
