import { indiaDate } from "@/features/admin/lib/dates";
import type { AdminWish, CatalogUpdate, WishFilter } from "@/features/admin/types";
import type { Branding } from "@/features/site-config/types";
import { HttpError, readJson, type Route } from "../http";
import { adminCatalog, adminConfig } from "../site-config";
import { MOCK_USER, type MockState, type StoredWish } from "../state";
import { adminOnly } from "./admin-only";
import { removeWish } from "./wishes";

const PAGE_SIZE = 20;

const FILTERS: Record<WishFilter, (w: AdminWish) => boolean> = {
  all: () => true,
  today: (w) => indiaDate(new Date(w.createdAt)) === indiaDate(new Date()),
  unopened: (w) => w.viewCount === 0,
  blocked: (w) => Boolean(w.owner?.blockedAt),
};

function adminWish(state: MockState, w: StoredWish): AdminWish {
  const { id, slug, occasion, templateId, viewCount, createdAt, expiresAt } = w;
  const { name, email } = MOCK_USER;
  const blockedAt = state.blocked.has(MOCK_USER.id) ? new Date().toISOString() : null;
  const owner = w.ownerId ? { id: w.ownerId, name, email, blockedAt } : null;
  return {
    id,
    slug,
    occasion,
    templateId,
    viewCount,
    createdAt,
    expiresAt: expiresAt ?? null,
    owner,
  };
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
    path: /^\/api\/v1\/admin\/wishes$/,
    handle: ({ state, url }) => {
      const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
      const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
      const filter = url.searchParams.get("filter") ?? "all";
      if (!Object.hasOwn(FILTERS, filter))
        throw new HttpError(400, "VALIDATION_ERROR", "Invalid request payload");
      const found = state.wishes
        .filter((w) => w.slug.includes(q) || (w.ownerId !== null && MOCK_USER.email.includes(q)))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((w) => adminWish(state, w))
        .filter(FILTERS[filter as WishFilter]);
      const items = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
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

export const adminRoutes: Route[] = adminOnly(routes);
