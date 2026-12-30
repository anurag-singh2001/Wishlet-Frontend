import type { IncomingMessage, ServerResponse } from "node:http";
import { MOCK_TOKEN, MOCK_USER, type MockState } from "./state";

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export interface Context {
  req: IncomingMessage;
  state: MockState;
  url: URL;
  /** Path captures, in order. */
  params: string[];
}

export interface Reply {
  status?: number;
  body?: unknown;
  /** Raw bytes instead of JSON. */
  raw?: { type: string; data: Buffer };
}

export interface Route {
  method: string;
  path: RegExp;
  handle: (ctx: Context) => Reply | Promise<Reply>;
}

const MAX_BODY = 12 * 1024 * 1024;

export async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, "PAYLOAD_TOO_LARGE", "Request is too large.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const text = (await readBody(req)).toString("utf8");
  try {
    const value: unknown = JSON.parse(text || "{}");
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
  } catch {
    // falls through to the 400 below
  }
  throw new HttpError(400, "VALIDATION_ERROR", "Invalid request payload");
}

export function signedIn(req: IncomingMessage): boolean {
  return req.headers.authorization === `Bearer ${MOCK_TOKEN}`;
}

export function requireUser(req: IncomingMessage): typeof MOCK_USER {
  if (!signedIn(req)) throw new HttpError(401, "UNAUTHORIZED", "Sign in required.");
  return MOCK_USER;
}

export function send(req: IncomingMessage, res: ServerResponse, reply: Reply): void {
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin ?? "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With, Accept, X-Delete-Token",
  );
  res.setHeader("Vary", "Origin");
  res.statusCode = reply.status ?? 200;
  if (reply.raw) {
    res.setHeader("Content-Type", reply.raw.type);
    res.end(reply.raw.data);
  } else if (reply.body === undefined) {
    res.end();
  } else {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(reply.body));
  }
}
