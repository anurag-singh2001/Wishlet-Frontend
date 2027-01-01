import type { AdminStats, AdminWish, CatalogUpdate } from "@/features/admin/types";
import type { Branding } from "@/features/site-config/types";
import { HttpError, readJson, requireUser, type Route } from "../http";
import { adminCatalog, adminConfig } from "../site-config";
import { MOCK_USER, type MockState, type StoredWish } from "../state";
import { removeWish } from "./wishes";

const PAGE_SIZE = 20;
const DAY_MS = 86_400_000;

function countBy(wishes: StoredWish[], key: "occasion" | "templateId"): [string, number][] {
  const counts = new Map<string, number>();
  for (const w of wishes) counts.set(w[key], (counts.get(w[key]) ?? 0) + 1);
  return [...counts];
}

function stats(state: MockState, days: number): AdminStats {
  const since = Date.now() - days * DAY_MS;
  const recent = state.wishes.filter((w) => Date.parse(w.createdAt) >= since);
  const perDay = Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.now() - (days - 1 - i) * DAY_MS).toISOString().slice(0, 10);
    return { date, wishes: recent.filter((w) => w.createdAt.startsWith(date)).length };
  });
  const sum = (f: (w: StoredWish) => number): number => state.wishes.reduce((n, w) => n + f(w), 0);
  return {
    totals: {
      wishes: state.wishes.length,
      views: sum((w) => w.viewCount),
      reactions: sum((w) => w.reactions.size),
      users: 1,
    },
    perDay,
    perOccasion: countBy(recent, "occasion").map(([occasion, wishes]) => ({ occasion, wishes })),
    perTemplate: countBy(recent, "templateId").map(([templateId, wishes]) => ({
      templateId,
      wishes,
    })),
  };
}

function adminWish(state: MockState, w: StoredWish): AdminWish {
  const { id, slug, occasion, templateId, viewCount, createdAt } = w;
  const { name, email } = MOCK_USER;
  const blockedAt = state.blocked.has(MOCK_USER.id) ? new Date().toISOString() : null;
  const owner = w.ownerId ? { id: w.ownerId, name, email, blockedAt } : null;
  return { id, slug, occasion, templateId, viewCount, createdAt, owner };
}

const routes: Route[] = [
  {
    method: "GET",
    path: /^\/api\/v1\/admin\/config$/,
    handle: ({ state }) => ({ body: adminConfig(state) }),
  },
  {
    method: "PUT",
    path: /^\/api\/v1\/admin\/config\/branding$/,
    handle: async ({ req, state }) => {
      state.branding = (await readJson(req)) as unknown as Branding;
      return { body: state.branding };
    },
  },
  {
    method: "PUT",
    path: /^\/api\/v1\/admin\/config\/catalog$/,
    handle: async ({ req, state }) => {
      const { occasions } = (await readJson(req)) as unknown as Partial<CatalogUpdate>;
      if (!Array.isArray(occasions))
        throw new HttpError(400, "VALIDATION_ERROR", "Invalid request payload");
      state.occasions = occasions.flatMap((o) => {
        const known = state.occasions.find((s) => s.id === o.id);
        return known ? [{ ...o, kind: known.kind }] : [];
      });
      return { body: adminCatalog(state) };
    },
  },
  {
    method: "GET",
    path: /^\/api\/v1\/admin\/stats$/,
    handle: ({ state, url }) => ({
      body: stats(state, Math.min(365, Math.max(1, Number(url.searchParams.get("days")) || 30))),
    }),
  },
  {
    method: "GET",
    path: /^\/api\/v1\/admin\/wishes$/,
    handle: ({ state, url }) => {
      const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
      const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
      const found = state.wishes
        .filter((w) => w.slug.includes(q) || (w.ownerId !== null && MOCK_USER.email.includes(q)))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const items = found
        .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
        .map((w) => adminWish(state, w));
      return { body: { items, total: found.length, page } };
    },
  },
  {
    method: "DELETE",
    path: /^\/api\/v1\/admin\/wishes\/([^/]+)$/,
    handle: ({ state, params: [id] }) => {
      const wish = state.wishes.find((w) => w.id === id);
      if (!wish) throw new HttpError(404, "NOT_FOUND", "Wish not found");
      removeWish(state, wish);
      return { body: { success: true } };
    },
  },
  {
    method: "POST",
    path: /^\/api\/v1\/admin\/users\/([^/]+)\/(block|unblock)$/,
    handle: ({ state, params: [id, action] }) => {
      if (id !== MOCK_USER.id) throw new HttpError(404, "NOT_FOUND", "User not found");
      const blocked = action === "block";
      if (blocked) state.blocked.add(id);
      else state.blocked.delete(id);
      return { body: { success: true, blocked } };
    },
  },
];

/** Every admin route needs the session and an admin (`/__mock?admin=0` switches that off). */
export const adminRoutes: Route[] = routes.map((route) => ({
  ...route,
  handle: (ctx) => {
    requireUser(ctx.req);
    if (!ctx.state.admin) throw new HttpError(403, "FORBIDDEN", "Admins only");
    return route.handle(ctx);
  },
}));
