import assert from "node:assert/strict";
import { test } from "node:test";
import type { CatalogOccasion } from "../types";
import { indiaDate, timeLeft, festivalDaysLeft } from "./dates";
import { adminHref, liveFestival, parseRange, resolveRange } from "./range";

const festival = (change: Partial<CatalogOccasion>): CatalogOccasion => ({
  id: "newyear",
  label: "New Year",
  tint: "#000000",
  kind: "festival",
  enabled: true,
  order: 0,
  festiveLook: true,
  startsAt: "2026-12-27T00:00:00.000Z",
  endsAt: "2027-01-03T23:59:59.000Z",
  status: "live",
  badge: null,
  ...change,
});

test("dates are India dates", () => {
  assert.equal(indiaDate(new Date("2026-12-31T18:29:59Z")), "2026-12-31");
  assert.equal(indiaDate(new Date("2026-12-31T18:30:00Z")), "2027-01-01");
});

test("an unknown range falls back to 30 days", () => {
  for (const value of [null, "", "14", "Festival"]) assert.equal(parseRange(value), "30");
  assert.equal(parseRange("7"), "7");
  assert.equal(parseRange("festival"), "festival");
});

test("ranges end today and include it", () => {
  assert.deepEqual(resolveRange("30", null, "2027-01-01"), {
    key: "30",
    from: "2026-12-03",
    to: "2027-01-01",
    days: 30,
    label: "30 days",
  });
  assert.equal(resolveRange("7", null, "2027-01-01").from, "2026-12-26");
  assert.equal(resolveRange("festival", null, "2027-01-01").key, "30");
});

test("the live festival uses its own dates up to today", () => {
  const live = liveFestival([festival({})], "2027-01-01");
  assert.deepEqual(live, {
    id: "newyear",
    label: "New Year",
    from: "2026-12-27",
    to: "2027-01-01",
  });
  assert.equal(resolveRange("festival", live, "2027-01-01").days, 6);
  assert.equal(liveFestival([festival({ status: "ended" })], "2027-01-01"), null);
  assert.equal(liveFestival([festival({ startsAt: null })], "2027-01-01"), null);
  assert.equal(liveFestival([festival({ kind: "core" })], "2027-01-01"), null);
  const long = liveFestival([festival({ startsAt: "2020-01-01T00:00:00.000Z" })], "2027-01-01");
  assert.equal(resolveRange("festival", long, "2027-01-01").days, 400);
});

test("links keep the range", () => {
  assert.equal(adminHref("/admin", "30"), "/admin");
  assert.equal(adminHref("/admin/likes", "festival"), "/admin/likes?range=festival");
});

test("time left", () => {
  const now = Date.parse("2027-01-01T00:00:00Z");
  assert.equal(timeLeft("2027-01-01T00:30:00Z", now), "Less than 1 hour left");
  assert.equal(timeLeft("2027-01-01T22:00:00Z", now), "22 hours left");
  assert.equal(timeLeft("2027-01-07T01:00:00Z", now), "6 days left");
  assert.equal(timeLeft("2026-12-31T00:00:00Z", now), "Closed");
  assert.equal(festivalDaysLeft("2027-01-03", "2027-01-01"), "2 days left");
  assert.equal(festivalDaysLeft("2027-01-01", "2027-01-01"), "Last day");
  assert.equal(festivalDaysLeft(null, "2027-01-01"), null);
});
