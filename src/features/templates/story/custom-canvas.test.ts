import assert from "node:assert/strict";
import { test } from "node:test";
import { cardMessage, nameSize, titleSize } from "./custom-canvas-text";
import { hasDevanagari, splitRuns } from "./devanagari";
import { getStoryFonts, KALAM } from "./fonts";

const families = (theme: unknown): string[] =>
  getStoryFonts("custom-canvas", theme).map((f) => f.family);

test("custom card fonts follow the theme, with Kalam for Hindi", () => {
  assert.deepEqual(families({ font: "classic" }), ["Playfair Display", KALAM]);
  assert.deepEqual(families({ font: "handwritten" }), ["Caveat", KALAM]);
  assert.deepEqual(families({ font: "modern" }), ["Bricolage Grotesque", KALAM]);
  assert.deepEqual(families({ font: "fancy" }), ["Great Vibes", "Playfair Display", KALAM]);
  assert.deepEqual(families(undefined), ["Caveat", KALAM]);
  assert.deepEqual(families({ font: "bold" }), ["Yeseva One", "Playfair Display", KALAM]);
  assert.deepEqual(families({ font: "friendly" }), [KALAM]);
});

test("other templates keep their fonts whatever the theme says", () => {
  assert.deepEqual(
    getStoryFonts("thank-you-botanical", { font: "fancy" }).map((f) => f.family),
    ["Caveat"],
  );
});

test("long titles and names get smaller, long messages are cut", () => {
  assert.ok(titleSize("x".repeat(40), "classic") < titleSize("Hello", "classic"));
  assert.ok(nameSize("x".repeat(30), "modern") < nameSize("Priya", "modern"));
  assert.equal([...cardMessage("x".repeat(500), true)].length, 200);
  assert.equal([...cardMessage("x".repeat(500), false)].length, 360);
  assert.ok(!cardMessage("a\n".repeat(20), false).includes("\n"));
  assert.ok(cardMessage("one\ntwo\nthree", true).includes("\n"));
  // Few line breaks, but the last line wraps: too tall next to a photo.
  assert.ok(!cardMessage(`${"a\n".repeat(5)}${"word ".repeat(30)}`, true).includes("\n"));
});

test("Hindi pieces are drawn apart from the rest of the text", () => {
  assert.deepEqual(splitRuns("मित्र!❤️"), ["मित्र", "!❤️"]);
  assert.deepEqual(splitRuns("Priya"), ["Priya"]);
  const family = "\u{1F468}\u200D\u{1F469}";
  assert.deepEqual(splitRuns(`मित्र${family}`), ["मित्र", family]);
  assert.deepEqual(splitRuns("क्\u200Dष"), ["क्\u200Dष"]);
  assert.ok(hasDevanagari("Holi होली"));
  assert.ok(!hasDevanagari("Fête ❤️"));
});
