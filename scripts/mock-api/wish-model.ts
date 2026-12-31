import type { IncomingMessage } from "node:http";
import { REACTIONS, type ReactionId } from "@/lib/api";
import { HttpError, signedIn } from "./http";
import { MOCK_USER, type MockState, type StoredWish } from "./state";

export function isExpired(wish: StoredWish): boolean {
  return wish.expiresAt !== null && Date.parse(wish.expiresAt) < Date.now();
}

export function reactionsEnabled(wish: StoredWish): boolean {
  return wish.content.reactionsEnabled !== false;
}

export function reactionCounts(wish: StoredWish): Record<ReactionId, number> {
  const given = [...wish.reactions.values()];
  return Object.fromEntries(
    REACTIONS.map(({ id }) => [id, given.filter((r) => r === id).length]),
  ) as Record<ReactionId, number>;
}

/** 404 when missing, 410 when expired. */
export function findWish(state: MockState, slug: string): StoredWish {
  const wish = state.wishes.find((w) => w.slug === slug);
  if (!wish) throw new HttpError(404, "NOT_FOUND", "Wish not found");
  if (isExpired(wish)) throw new HttpError(410, "EXPIRED", "This wish has expired.");
  return wish;
}

/** Owner proof like the backend: delete token and/or the signed-in owner. */
export function assertOwner(req: IncomingMessage, wish: StoredWish): void {
  const token = req.headers["x-delete-token"];
  const byOwner = signedIn(req) && wish.ownerId === MOCK_USER.id;
  if (token === undefined && !signedIn(req)) {
    throw new HttpError(400, "VALIDATION_ERROR", "X-Delete-Token header is required");
  }
  if (token !== wish.deleteToken && !byOwner) {
    throw new HttpError(403, "FORBIDDEN", "Invalid delete token");
  }
}

/** Content safe for the public GET: no asset ids. */
export function publicContent(wish: StoredWish): StoredWish["content"] {
  const content = { ...wish.content };
  delete content.photoPublicId;
  delete content.voicePublicId;
  return content;
}

/** `farewell-1a2b3c4d` for custom wishes (from occasionName), else the occasion id. */
export function slugPrefix(occasion: string, content: StoredWish["content"]): string {
  const clean = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (occasion !== "custom") return clean(occasion) || "wish";
  const theme = content.theme as { occasionName?: unknown } | undefined;
  const name = typeof theme?.occasionName === "string" ? theme.occasionName : "";
  // As in the backend: accents are dropped, and a name without Latin letters gives `custom`.
  const prefix = clean(name.normalize("NFKD")).slice(0, 20);
  return /[a-z]/.test(prefix) ? prefix : "custom";
}
