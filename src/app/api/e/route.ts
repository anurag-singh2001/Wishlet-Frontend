import { after } from "next/server";
import { API_URL } from "@/lib/api";
import { buildBatch, forwardBatch, isBot, readLimited, sameOrigin } from "@/lib/insights/server";

/** Room for two 60 s attempts at a sleeping backend, after the answer has gone out. */
export const maxDuration = 130;

const answer = (status: number): Response => new Response(null, { status });

export async function POST(request: Request): Promise<Response> {
  const key = process.env.EVENTS_KEY;
  if (!key) return answer(204);
  if (!sameOrigin(request.headers)) return answer(403);
  if (isBot(request.headers.get("user-agent") ?? "")) return answer(204);
  let body: unknown;
  try {
    const text = await readLimited(request);
    if (text === null) return answer(413);
    body = JSON.parse(text);
  } catch {
    return answer(400);
  }
  const batch = buildBatch(body, request.headers);
  if (!batch) return answer(400);
  after(() => forwardBatch(`${API_URL}/api/v1/events`, key, batch));
  return answer(204);
}
