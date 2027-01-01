import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildBatch,
  forwardBatch,
  MAX_BODY_BYTES,
  readLimited,
  RETRY_DELAY_MS,
  sameOrigin,
  TIMEOUT_MS,
  type ForwardBatch,
} from "./server";
import { uuid } from "./storage";
import { maxDuration } from "../../app/api/e/route";

const headers = (h: Record<string, string>): Headers => new Headers(h);

test("only our own pages may post", () => {
  const host = "wishlet.co.in";
  assert.ok(sameOrigin(headers({ host, origin: `https://${host}` })));
  assert.ok(sameOrigin(headers({ host, "sec-fetch-site": "same-origin" })));
  assert.ok(!sameOrigin(headers({ host, origin: "https://evil.example" })));
  assert.ok(!sameOrigin(headers({ host, "sec-fetch-site": "cross-site" })));
  assert.ok(!sameOrigin(headers({ host })));
});

test("the limit holds without a Content-Length", async () => {
  const body = (size: number): Request =>
    new Request("http://x", { method: "POST", body: "a".repeat(size) });
  assert.equal(await readLimited(body(MAX_BODY_BYTES + 1)), null);
  assert.equal((await readLimited(body(10)))?.length, 10);
});

test("the site adds country, region and device and drops bad events", () => {
  const visit = { id: uuid(), visitorId: uuid(), source: "direct", country: "US", note: "Priya" };
  const good = { id: uuid(), name: "maker_opened", at: new Date().toISOString(), props: {} };
  const batch = buildBatch(
    { visit, events: [good, { ...good, name: "wish_shared" }] },
    headers({
      "user-agent": "iPhone",
      "x-vercel-ip-country": "IN",
      "x-vercel-ip-country-region": "MH",
    }),
  );
  assert.deepEqual(
    [batch?.visit.country, batch?.visit.region, batch?.visit.device],
    ["IN", "MH", "iphone"],
  );
  assert.equal(batch?.events.length, 1);
  assert.doesNotMatch(JSON.stringify(batch), /Priya/);
});

const noWait = (): Promise<void> => Promise.resolve();

test("pauses before the one retry and still fits in maxDuration", async () => {
  const log: (string | number)[] = [];
  const fail: typeof fetch = () => {
    log.push("call");
    return Promise.reject(new Error("offline"));
  };
  await forwardBatch("http://x", "k", {} as ForwardBatch, fail, (ms) => {
    log.push(ms);
    return Promise.resolve();
  });
  assert.deepEqual(log, ["call", RETRY_DELAY_MS, "call"]);
  assert.ok(2 * TIMEOUT_MS + RETRY_DELAY_MS < maxDuration * 1000);
});

test("retries once on failures, never on refusals", async () => {
  const calls = async (status: number, body = "{}"): Promise<number> => {
    let count = 0;
    await forwardBatch(
      "http://x",
      "k",
      {} as ForwardBatch,
      () => {
        count++;
        return Promise.resolve(new Response(body, { status }));
      },
      noWait,
    );
    return count;
  };
  for (const status of [400, 401, 413]) assert.equal(await calls(status), 1);
  assert.equal(await calls(503, '{"error":"RECORDING_OFF"}'), 1);
  assert.equal(await calls(503), 2);
  assert.equal(await calls(500), 2);
});
