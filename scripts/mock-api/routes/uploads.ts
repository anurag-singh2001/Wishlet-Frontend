import { randomUUID } from "node:crypto";
import type { IncomingMessage } from "node:http";
import { HttpError, readBody, readJson, requireUser, type Context, type Route } from "../http";

/** The `file` field of a multipart form, parsed with the built-in web APIs. */
async function formFile(req: IncomingMessage): Promise<{ file: File; folder: string }> {
  const headers = { "content-type": req.headers["content-type"] ?? "" };
  const body = new Uint8Array(await readBody(req));
  const form = await new Response(body, { headers }).formData().catch(() => null);
  const file = form?.get("file");
  if (!form || !(file instanceof File)) {
    throw new HttpError(400, "VALIDATION_ERROR", "No file uploaded.");
  }
  return { file, folder: String(form.get("folder") ?? "wishlet/wishes") };
}

async function store({ req, state }: Context, file: File): Promise<{ url: string; key: string }> {
  const key = randomUUID();
  state.uploads.set(key, { type: file.type, data: Buffer.from(await file.arrayBuffer()) });
  return { url: `http://${req.headers.host}/__files/${key}`, key };
}

export const uploadRoutes: Route[] = [
  {
    method: "POST",
    path: /^\/api\/v1\/uploads\/signature$/,
    handle: async ({ req }) => {
      requireUser(req);
      const audio = (await readJson(req)).kind === "audio";
      return {
        body: {
          signature: "mock-signature",
          timestamp: Math.floor(Date.now() / 1000),
          folder: audio ? "wishlet/voice" : "wishlet/wishes",
          apiKey: "mock-api-key",
          cloudName: "mock",
          uploadUrl: `http://${req.headers.host}/__upload/${audio ? "video" : "image"}`,
          ...(audio ? { params: { allowed_formats: "webm,ogg,m4a,mp4,mp3,aac,wav,opus" } } : {}),
        },
      };
    },
  },
  {
    // Stands in for Cloudinary's direct upload.
    method: "POST",
    path: /^\/__upload\/(image|video)$/,
    handle: async (ctx) => {
      const { file, folder } = await formFile(ctx.req);
      const { url, key } = await store(ctx, file);
      const duration = ctx.params[0] === "video" ? { duration: 3 } : {};
      return { body: { secure_url: url, public_id: `${folder}/${key}`, ...duration } };
    },
  },
  {
    // Server-assisted fallback upload.
    method: "POST",
    path: /^\/api\/v1\/uploads\/image$/,
    handle: async (ctx) => {
      requireUser(ctx.req);
      const { url, key } = await store(ctx, (await formFile(ctx.req)).file);
      return { status: 201, body: { url, publicId: `wishlet/wishes/${key}` } };
    },
  },
  {
    method: "GET",
    path: /^\/__files\/([\w-]+)$/,
    handle: ({ state, params: [key] }) => {
      const raw = state.uploads.get(key);
      if (!raw) throw new HttpError(404, "NOT_FOUND", "File not found");
      return { raw };
    },
  },
  {
    method: "POST",
    path: /^\/api\/v1\/admin\/logo$/,
    handle: async ({ req }) => {
      requireUser(req);
      const { file } = await formFile(req);
      // A data URL, as the backend returns without Cloudinary.
      const data = Buffer.from(await file.arrayBuffer()).toString("base64");
      return {
        status: 201,
        body: { url: `data:${file.type};base64,${data}`, publicId: "local_dev_logo" },
      };
    },
  },
];
