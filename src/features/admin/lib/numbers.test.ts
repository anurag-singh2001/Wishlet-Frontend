import assert from "node:assert/strict";
import { test } from "node:test";
import { heatLevel, indexAt, nextIndex } from "./chart";
import { countChange, percent, shareChange, shareText } from "./numbers";
import { linkLabel, trackedPath } from "./tracked-link";

test("under 20 shows the count, not a percentage", () => {
  assert.equal(percent(5, 19), null);
  assert.equal(percent(5, 20), "25%");
  assert.equal(shareText(3, 12), "3 of 12. Too few to compare");
  assert.equal(shareText(0, 0), "None yet");
});

test("change against the days before", () => {
  assert.deepEqual(countChange(2480, 1797), { direction: "up", text: "Up 38%" });
  assert.deepEqual(countChange(50, 100), { direction: "down", text: "Down 50%" });
  assert.equal(countChange(100, 100)?.direction, "same");
  assert.equal(countChange(100, null), null);
  // Never a division by zero.
  assert.equal(countChange(10, 0)?.text, "0 before. Too few to compare");
  assert.equal(
    shareChange({ count: 75, total: 100 }, { count: 71, total: 100 })?.text,
    "Up 4 points",
  );
  assert.equal(shareChange({ count: 1, total: 100 }, null), null);
  assert.equal(shareChange({ count: 1, total: 100 }, { count: 0, total: 0 }), null);
});

test("a tracked link is what the server will count", () => {
  assert.equal(linkLabel("Lohri Reel"), "lohri-reel");
  assert.equal(linkLabel("  New year, reel #2! "), "new-year-reel-2");
  assert.equal(linkLabel("a".repeat(80)).length, 60);
  for (const unusable of ["", "   ", "---", "...", "नया साल"])
    assert.equal(linkLabel(unusable), "");
  assert.equal(
    trackedPath("Lohri reel", "Instagram"),
    "/?utm_source=instagram&utm_campaign=lohri-reel",
  );
  assert.equal(trackedPath("Lohri reel", " "), null);
});

test("chart keys and points", () => {
  assert.equal(nextIndex("ArrowRight", 2, 3), 2);
  assert.equal(nextIndex("End", 0, 30), 29);
  assert.equal(nextIndex("Enter", 0, 30), null);
  assert.equal(nextIndex("ArrowDown", 3, 56, 8), 11);
  assert.equal(nextIndex("ArrowUp", 3, 56, 8), 3);
  assert.equal(indexAt(299, 300, 30), 29);
  assert.equal(indexAt(-5, 300, 30), 0);
  assert.equal(heatLevel(0, 10), 0);
  assert.equal(heatLevel(1, 100), 1);
  assert.equal(heatLevel(10, 10), 5);
});
