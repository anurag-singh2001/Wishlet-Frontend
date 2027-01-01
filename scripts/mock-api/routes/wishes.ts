import { REACTIONS, type ReactionId } from "@/lib/api";
import { HttpError, readJson, type Route } from "../http";
import type { MockState, StoredWish } from "../state";
import {
  assertOwner,
  findWish,
  publicContent,
  reactionCounts,
  reactionsEnabled,
} from "../wish-model";
import { createRoute } from "./create-wish";

const WISH = "^/api/v1/wishes/([^/]+)";

/** Removes by id or slug. */
export function removeWish(state: MockState, wish: StoredWish): void {
  state.wishes = state.wishes.filter((w) => w !== wish);
}

export const wishRoutes: Route[] = [
  createRoute,
  {
    method: "GET",
    path: new RegExp(`${WISH}$`),
    handle: ({ state, params: [slug] }) => {
      const wish = findWish(state, slug);
      const { templateId, occasion, createdAt, expiresAt } = wish;
      return {
        body: { slug, templateId, occasion, content: publicContent(wish), createdAt, expiresAt },
      };
    },
  },
  {
    method: "DELETE",
    path: new RegExp(`${WISH}$`),
    handle: ({ req, state, params: [key] }) => {
      const wish = state.wishes.find((w) => w.id === key || w.slug === key);
      if (!wish) throw new HttpError(404, "NOT_FOUND", "Wish not found");
      assertOwner(req, wish);
      removeWish(state, wish);
      return {
        body: { success: true, message: "Wish and associated media assets deleted successfully" },
      };
    },
  },
  {
    method: "POST",
    path: new RegExp(`${WISH}/view$`),
    handle: ({ state, params: [slug] }) => ({
      body: { viewCount: ++findWish(state, slug).viewCount },
    }),
  },
  {
    method: "GET",
    path: new RegExp(`${WISH}/stats$`),
    handle: ({ req, state, params: [slug] }) => {
      const wish = findWish(state, slug);
      assertOwner(req, wish);
      const { viewCount, createdAt, expiresAt } = wish;
      return {
        body: {
          viewCount,
          createdAt,
          expiresAt,
          reactions: reactionCounts(wish),
          reactionsEnabled: reactionsEnabled(wish),
        },
      };
    },
  },
  {
    method: "POST",
    path: new RegExp(`${WISH}/reactions$`),
    handle: async ({ req, state, params: [slug] }) => {
      const { reaction, voterId } = await readJson(req);
      const wish = findWish(state, slug);
      const known = REACTIONS.some((r) => r.id === reaction);
      if (typeof voterId !== "string" || (reaction !== null && !known)) {
        throw new HttpError(400, "VALIDATION_ERROR", "Invalid request payload");
      }
      if (!reactionsEnabled(wish)) {
        throw new HttpError(403, "REACTIONS_DISABLED", "Reactions are turned off for this wish.");
      }
      if (reaction === null) wish.reactions.delete(voterId);
      else wish.reactions.set(voterId, reaction as ReactionId);
      return { body: { reaction } };
    },
  },
  {
    method: "PATCH",
    path: new RegExp(`${WISH}/settings$`),
    handle: async ({ req, state, params: [slug] }) => {
      const body = await readJson(req);
      const wish = findWish(state, slug);
      assertOwner(req, wish);
      if (typeof body.reactionsEnabled !== "boolean") {
        throw new HttpError(400, "VALIDATION_ERROR", "Invalid request payload");
      }
      wish.content = { ...wish.content, reactionsEnabled: body.reactionsEnabled };
      return { body: { reactionsEnabled: body.reactionsEnabled } };
    },
  },
];
