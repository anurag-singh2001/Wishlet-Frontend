import assert from "node:assert/strict";
import { test } from "node:test";
import type { DesignRow, JourneyReport, SourceRow, StepName } from "../report-types";
import { placeRows } from "./audience";
import { stepRows } from "./journey";
import { sourceLabel, stateName } from "./labels";
import { worthALook } from "./worth";

const NAMES: StepName[] = ["maker_wanted", "maker_opened", "design_chosen"];
const steps = (...visits: number[]): JourneyReport["steps"] =>
  visits.map((n, i) => ({ step: NAMES[i], visits: n }));
const source = (name: string, visitors: number, made: number): SourceRow => ({
  source: name,
  visitors,
  started: made,
  made,
  madeShare: visitors ? made / visitors : null,
});
const design = (chosen: number, finished: number): DesignRow => ({
  templateId: "x",
  occasion: "birthday",
  chosen,
  finished,
  finishedShare: chosen ? finished / chosen : null,
  made: finished,
  opened: 0,
  reacted: 0,
  reactedShare: null,
});
const name = (): string => "Birthday Minimal";

test("three lines, in order", () => {
  const lines = worthALook(
    steps(1260, 1010, 842),
    [source("wish", 1000, 1), source("google", 100, 47), source("instagram", 100, 26)],
    [design(100, 59)],
    name,
  );
  assert.deepEqual(
    lines.map((l) => l.title),
    [
      "Signing in loses the most visits",
      "Google visitors finish a wish more often than Instagram visitors",
      "Birthday Minimal is picked, then dropped",
    ],
  );
  assert.equal(lines[0].body, "250 of 1,260 visits leave at that step.");
  assert.equal(lines[1].body, "47% make a wish, against 26%.");
});

test("no line while a group has under 30", () => {
  const lines = worthALook(
    steps(29, 1),
    [source("google", 29, 20), source("instagram", 100, 1)],
    [design(29, 1)],
    name,
  );
  assert.deepEqual(lines, []);
});

test("no line when nothing differs enough", () => {
  const alike = [source("google", 100, 40), source("instagram", 100, 30)];
  assert.deepEqual(worthALook(steps(100, 100), alike, [design(100, 70)], name), []);
});

test("the step that loses most is marked", () => {
  const rows = stepRows(steps(100, 90, 40));
  assert.deepEqual(
    rows.map((r) => [r.lost, r.worst]),
    [
      [0, false],
      [10, false],
      [50, true],
    ],
  );
  assert.equal(rows[2].note, "50 left before choosing. Most lost here");
  assert.ok(stepRows(steps(0, 0)).every((r) => !r.worst));
});

test("the direct source reads well in a title", () => {
  const lines = worthALook([], [source("direct", 100, 50), source("x", 100, 20)], [], name);
  assert.equal(lines[0]?.title, "Direct visitors finish a wish more often than X visitors");
});

test("too few visits mark no step", () => {
  assert.ok(stepRows(steps(7, 5)).every((r) => !r.worst && !r.note.includes("Most lost")));
  assert.equal(stepRows(steps(30, 5))[1].worst, true);
});

test("places and labels", () => {
  const states = ["MH", "DL", "UP", "KA", "GJ", "TN"].map((region, i) => ({
    region,
    visitors: 60 - i,
  }));
  const rows = placeRows({ states, unknownState: 5, outsideIndia: 7, unknown: 0 });
  assert.equal(rows[0].label, "Maharashtra");
  assert.deepEqual(rows.slice(5), [
    { label: "Rest of India", value: 60 },
    { label: "Outside India", value: 7 },
  ]);
  assert.equal(stateName("DH"), "Dadra, Nagar Haveli and Daman and Diu");
  assert.equal(sourceLabel("news.example.com"), "news.example.com");
  assert.equal(sourceLabel("wish"), "A wish they received");
});
