import assert from "node:assert/strict";
import { test } from "node:test";
import { fitStory, STORY } from "../story/custom-canvas-fit";
import { titleSize } from "../story/custom-canvas-text";
import { toSafeTheme } from "./theme";
import { countLines, cutText, estimate, fitWords, graphemes, shrinkToWidth } from "./word-fit";

const measure = estimate("classic");
const HINDI = "शुभकामनाएँ";

test("text that fits keeps its size; a long word shrinks it until it fits", () => {
  assert.equal(fitWords("We will miss you", 88, 820, 48, measure), 88);
  const size = fitWords("A wonderfulwonderful day", 120, 820, 48, measure);
  assert.ok(size < 120 && measure("wonderfulwonderful", size) <= 820);
  assert.equal(fitWords("x".repeat(80), 88, 820, 48, measure), 48);
  assert.equal(shrinkToWidth(40, 300, 301, 24), 39);
});

test("Hindi is measured and cut by whole letters", () => {
  assert.ok(graphemes(HINDI).length < [...HINDI].length);
  const size = fitWords(HINDI.repeat(2), 108, 820, 48, measure);
  assert.ok(size < 108 && measure(HINDI.repeat(2), size) <= 820);
  for (let max = 1; max < [...HINDI].length; max++) {
    const cut = cutText(HINDI, max);
    assert.deepEqual(graphemes(cut), graphemes(HINDI).slice(0, graphemes(cut).length));
  }
});

test("lines wrap between words and break only a word wider than the line", () => {
  assert.equal(countLines("aaaa bbbb", 10, 40, measure), 2);
  assert.equal(countLines("a".repeat(30), 10, 60, measure), 3);
});

test("the story card shrinks a heading or name whose word would split", () => {
  const theme = toSafeTheme({ title: "Congratulationsness", font: "bold", titleSize: 5 });
  const words = { recipientName: "Priya", senderName: "A", message: "", hasPhoto: false };
  const bold = estimate("bold");
  assert.ok(bold(theme.title, fitStory(theme, words).titleSize) <= STORY.width);
  const old = toSafeTheme({ title: "We will miss you" });
  assert.equal(fitStory(old, words).titleSize, titleSize(old.title, old.font));
});
