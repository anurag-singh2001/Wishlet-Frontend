import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { resolveExpiresAt } from "./keep-for";
import { startMock, type MockApi } from "./server";
import { createState, MOCK_TOKEN } from "./state";

const NOW = Date.parse("2027-01-01T00:00:00.000Z");
const DAY = 86_400_000;
const state = createState();
let mock: MockApi;
const auth = { Authorization: `Bearer ${MOCK_TOKEN}` };

before(async () => {
  mock = await startMock(0, state);
});
after(() => mock.close());

async function send(method: string, path: string, body: unknown) {
  const res = await fetch(`http://127.0.0.1:${mock.port}/api/v1/wishes${path}`, {
    method,
    headers: auth,
    body: JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json()) as Record<string, string> };
}

const wish = { templateId: "birthday-minimal", occasion: "birthday", content: {} };
const daysLeft = (iso: string): number => Math.round((Date.parse(iso) - Date.now()) / DAY);

test("each choice, its limits and broken values", () => {
  assert.equal(Date.parse(resolveExpiresAt(undefined, NOW)) - NOW, DAY);
  assert.equal(Date.parse(resolveExpiresAt({ days: 30 }, NOW)) - NOW, 30 * DAY);
  const until = new Date(NOW + 91 * DAY).toISOString();
  assert.equal(resolveExpiresAt({ until }, NOW), until);
  const bad = [
    null,
    {},
    { days: 2 },
    { days: "7" },
    { days: 7, until },
    { until: "2027-01-05T10:00:00" },
    { until: "soon" },
    { until: new Date(NOW + 30 * 60_000).toISOString() },
    { until: new Date(NOW + 92 * DAY).toISOString() },
  ];
  for (const keepFor of bad) {
    assert.throws(() => resolveExpiresAt(keepFor, NOW), /keepFor/, JSON.stringify(keepFor));
  }
});

test("create takes keepFor beside the content and does not store it", async () => {
  const made = await send("POST", "", { ...wish, keepFor: { days: 7 } });
  assert.equal(made.status, 201);
  assert.equal(daysLeft(made.body.expiresAt), 7);
  const inside = await send("POST", "", { ...wish, content: { keepFor: { days: 30 } } });
  assert.equal(daysLeft(inside.body.expiresAt), 1);
  assert.ok(!("keepFor" in state.wishes.at(-1)!.content));
  assert.equal((await send("POST", "", { ...wish, keepFor: { days: 2 } })).status, 400);
});

test("settings answers only what was sent, and an expired wish stays expired", async () => {
  const { slug } = (await send("POST", "", wish)).body;
  const moved = await send("PATCH", `/${slug}/settings`, { keepFor: { days: 30 } });
  assert.deepEqual(Object.keys(moved.body), ["expiresAt"]);
  assert.equal(daysLeft(moved.body.expiresAt), 30);
  const reactions = await send("PATCH", `/${slug}/settings`, { reactionsEnabled: false });
  assert.deepEqual(reactions.body, { reactionsEnabled: false });
  assert.equal((await send("PATCH", `/${slug}/settings`, {})).status, 400);
  state.wishes.find((w) => w.slug === slug)!.expiresAt = new Date(
    Date.now() + 30_000,
  ).toISOString();
  const late = await send("PATCH", `/${slug}/settings`, { keepFor: { days: 7 } });
  assert.equal(late.status, 410);
});
