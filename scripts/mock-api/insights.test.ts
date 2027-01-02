import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { addDays, indiaDate } from "@/features/admin/lib/dates";
import type { Reports } from "@/features/admin/report-types";
import type { AdminWishPage } from "@/features/admin/types";
import { startMock, type MockApi } from "./server";
import { MOCK_TOKEN } from "./state";

let mock: MockApi;
const today = indiaDate(new Date());
const month = `from=${addDays(today, -29)}&to=${today}`;

before(async () => {
  mock = await startMock(0);
});
after(() => mock.close());

async function get<T>(path: string, signedIn = true): Promise<{ status: number; body: T }> {
  const res = await fetch(`http://127.0.0.1:${mock.port}${path}`, {
    headers: signedIn ? { Authorization: `Bearer ${MOCK_TOKEN}` } : {},
  });
  return { status: res.status, body: (await res.json()) as T };
}

const report = async <K extends keyof Reports>(kind: K, query = month): Promise<Reports[K]> =>
  (await get<Reports[K]>(`/api/v1/admin/insights/${kind}?${query}`)).body;

const sum = (numbers: number[]): number => numbers.reduce((a, b) => a + b, 0);

test("the reports agree with each other", async () => {
  const overview = await report("overview");
  const sources = await report("sources");
  const likes = await report("likes");
  const journey = await report("journey");
  const wishes = overview.wishes.current;
  assert.ok(overview.visitors.current > 1000);
  assert.equal(overview.perDay.length, 30);
  assert.equal(sum(overview.perDay.map((d) => d.wishes)), wishes);
  assert.equal(likes.extras.wishes, wishes);
  assert.equal(sum(likes.designs.map((d) => d.made)), wishes);
  assert.equal(sum(likes.times.flat()), wishes);
  assert.equal(journey.steps[4].visits, wishes);
  assert.equal(journey.stoppedWriting.total, journey.steps[2].visits - journey.steps[3].visits);
  const fromWish = sources.sources.find((s) => s.source === "wish");
  assert.equal(fromWish?.visitors, overview.madeAfterWish.current.total);
  assert.equal(fromWish?.made, overview.madeAfterWish.current.count);
});

test("the earlier period is null before counting, and from/to are respected", async () => {
  assert.equal((await report("overview")).visitors.previous, null);
  const week = await report("overview", `from=${addDays(today, -6)}&to=${today}`);
  assert.equal(week.perDay.length, 7);
  assert.equal(typeof week.visitors.previous, "number");
});

test("empty and tiny data", async () => {
  await get("/__mock?insights=empty");
  const empty = await report("overview");
  assert.equal(empty.countingSince, null);
  assert.equal(empty.visitors.current, 0);
  await get("/__mock?insights=tiny");
  const tiny = (await report("overview")).visitors.current;
  assert.ok(tiny > 0 && tiny < 20);
  assert.equal((await get("/__mock?insights=lots")).status, 400);
  await get("/__mock?insights=full");
});

test("festivals are counted inside their own dates", async () => {
  await get("/__mock?festival=newyear");
  const { festivals } = await report("festivals");
  assert.equal(festivals.length, 3);
  assert.equal(festivals.find((f) => f.id === "newyear")?.status, "live");
  await get("/__mock?festival=none");
});

test("a festival without dates is answered as the server does", async () => {
  // Open at both ends: everything counts, and counting began partway through.
  const diwali = (await report("festivals")).festivals.find((f) => f.id === "diwali");
  assert.deepEqual(
    [diwali?.startsAt, diwali?.counted, diwali?.wishes, diwali?.finishedShare],
    [null, "part", 0, null],
  );
  await get("/__mock?insights=empty");
  const empty = (await report("festivals")).festivals.find((f) => f.id === "diwali");
  assert.deepEqual([empty?.counted, empty?.wishes], ["none", null]);
  await get("/__mock?insights=full");
});

test("dates are checked like the server does", async () => {
  const bad = [
    "",
    `from=${today}`,
    "from=2026-02-30&to=2026-03-01",
    "from=2027-01-02&to=2027-01-01",
    "from=2025-01-01&to=2027-01-01",
  ];
  for (const query of bad) {
    const res = await get(`/api/v1/admin/insights/likes?${query}`);
    assert.equal(res.status, 400, query);
  }
});

test("reports and wishes need an admin", async () => {
  const path = `/api/v1/admin/insights/journey?${month}`;
  assert.equal((await get(path, false)).status, 401);
  await get("/__mock?admin=0");
  assert.equal((await get(path)).status, 403);
  await get("/__mock?admin=1");
});

test("the wish list has expiresAt and filters", async () => {
  const list = async (filter: string): Promise<AdminWishPage> =>
    (await get<AdminWishPage>(`/api/v1/admin/wishes?filter=${filter}`)).body;
  const all = await list("all");
  assert.ok(all.items.some((w) => w.expiresAt === null));
  assert.ok(all.items.every((w) => w.expiresAt === null || w.expiresAt > w.createdAt));
  assert.ok((await list("unopened")).items.every((w) => w.viewCount === 0));
  assert.equal((await list("blocked")).total, 0);
  assert.equal((await get("/api/v1/admin/wishes?filter=nope")).status, 400);
});
