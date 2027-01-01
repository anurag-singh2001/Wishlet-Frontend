import type { OwnedWishSummary } from "@/lib/auth-api";
import { toSafeTheme } from "@/features/templates/custom/theme";
import { readJson, requireUser, type Route } from "../http";
import { MOCK_TOKEN, MOCK_USER, type StoredWish } from "../state";
import { isExpired, reactionCounts, reactionsEnabled } from "../wish-model";

function summary(wish: StoredWish): OwnedWishSummary {
  return {
    slug: wish.slug,
    occasion: wish.occasion,
    templateId: wish.templateId,
    recipientName: wish.content.recipientName || null,
    createdAt: wish.createdAt,
    expiresAt: wish.expiresAt,
    viewCount: wish.viewCount,
    reactions: reactionCounts(wish),
    reactionsEnabled: reactionsEnabled(wish),
    // Custom wishes carry their theme.
    ...(wish.occasion === "custom" ? { theme: toSafeTheme(wish.content.theme) } : {}),
  };
}

export const accountRoutes: Route[] = [
  {
    method: "POST",
    path: /^\/api\/v1\/auth\/google$/,
    handle: () => ({ body: { token: MOCK_TOKEN, user: MOCK_USER } }),
  },
  {
    method: "GET",
    path: /^\/api\/v1\/me$/,
    handle: ({ req, state }) => ({ body: { user: requireUser(req), isAdmin: state.admin } }),
  },
  {
    method: "GET",
    path: /^\/api\/v1\/me\/wishes$/,
    handle: ({ req, state }) => {
      const { id } = requireUser(req);
      const mine = state.wishes.filter((w) => w.ownerId === id && !isExpired(w));
      mine.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return { body: { wishes: mine.map(summary) } };
    },
  },
  {
    method: "POST",
    path: /^\/api\/v1\/me\/wishes\/claim$/,
    handle: async ({ req, state }) => {
      const { id } = requireUser(req);
      const { wishes } = await readJson(req);
      let claimed = 0;
      for (const item of Array.isArray(wishes)
        ? (wishes as { slug?: string; token?: string }[])
        : []) {
        const wish = state.wishes.find((w) => w.slug === item.slug);
        if (!wish || wish.ownerId || wish.deleteToken !== item.token) continue;
        wish.ownerId = id;
        claimed++;
      }
      return { body: { claimed } };
    },
  },
];
