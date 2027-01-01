import { randomBytes, randomUUID } from "node:crypto";
import { HttpError, readJson, requireUser, type Route } from "../http";
import { resolveExpiresAt } from "../keep-for";
import { publicConfig } from "../site-config";
import type { StoredWish } from "../state";
import { publicContent, slugPrefix } from "../wish-model";

/** POST /wishes: stores the whole `content`; hidden occasions are refused like the backend. */
export const createRoute: Route = {
  method: "POST",
  path: /^\/api\/v1\/wishes$/,
  handle: async ({ req, state }) => {
    const user = requireUser(req);
    const { templateId, occasion, content, keepFor } = await readJson(req);
    if (
      typeof templateId !== "string" ||
      typeof occasion !== "string" ||
      !content ||
      typeof content !== "object"
    ) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid request payload");
    }
    if (state.blocked.has(user.id))
      throw new HttpError(403, "BLOCKED", "Your account has been blocked.");
    const { templates } = publicConfig(state);
    if (!templates.some((t) => t.id === templateId && t.occasion === occasion)) {
      throw new HttpError(400, "UNAVAILABLE", "This occasion or template is not available.");
    }
    const stored = { ...(content as StoredWish["content"]) };
    // Top-level only, as in the backend: never stored.
    delete stored.keepFor;
    const wish: StoredWish = {
      id: randomUUID(),
      slug: `${slugPrefix(occasion, stored)}-${randomBytes(4).toString("hex")}`,
      templateId,
      occasion,
      content: stored,
      createdAt: new Date().toISOString(),
      expiresAt: resolveExpiresAt(keepFor),
      ownerId: user.id,
      deleteToken: randomBytes(24).toString("base64url"),
      viewCount: 0,
      reactions: new Map(),
    };
    state.wishes.push(wish);
    const url = `${req.headers.origin ?? "http://localhost:3000"}/w/${wish.slug}`;
    const { id, slug, createdAt, expiresAt, deleteToken } = wish;
    return {
      status: 201,
      body: {
        id,
        slug,
        templateId,
        occasion,
        content: publicContent(wish),
        createdAt,
        expiresAt,
        deleteToken,
        url,
      },
    };
  },
};
