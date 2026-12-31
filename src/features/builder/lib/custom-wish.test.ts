import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_THEME, MOODS } from "@/features/templates/custom/theme";
import {
  applyQuickChoice,
  currentMood,
  newCustomTheme,
  QUICK_CHOICES,
  quickChoiceId,
  surpriseLook,
  wishTheme,
} from "./custom-wish";
import { withCustomFirst } from "./occasions";

test("a quick choice sets the name, heading and look", () => {
  const theme = applyQuickChoice(newCustomTheme(), QUICK_CHOICES[1]);
  assert.equal(theme.occasionName, "Wedding");
  assert.equal(theme.title, "Happily ever after");
  assert.equal(currentMood(theme), "romantic");
  assert.equal(applyQuickChoice(theme, QUICK_CHOICES[0]).title, "We will miss you");
});

test("a quick choice keeps a heading the user typed, and their look", () => {
  const mine = { ...newCustomTheme(), title: "Bon voyage", ...MOODS.party };
  const theme = applyQuickChoice(mine, QUICK_CHOICES[0]);
  assert.equal(theme.title, "Bon voyage");
  assert.equal(currentMood(theme), "party");
});

test("a quick choice keeps colours the user changed", () => {
  const mine = { ...newCustomTheme(), palette: "forest" as const };
  const theme = applyQuickChoice(mine, QUICK_CHOICES[1]);
  assert.equal(theme.palette, "forest");
  assert.equal(theme.title, "Happily ever after");
});

test("analytics never get typed text", () => {
  assert.equal(quickChoiceId(" farewell "), "farewell");
  assert.equal(quickChoiceId("Rahul's secret party"), "other");
});

test("surprise always changes the look and keeps the words", () => {
  const theme = { ...newCustomTheme(), title: "Hi", ...MOODS.cute };
  for (const r of [0, 0.3, 0.6, 0.999]) {
    const next = surpriseLook(theme, () => r);
    assert.notEqual(currentMood(next), "cute");
    assert.equal(next.title, "Hi");
  }
});

test("only custom wishes have a theme, and it is always complete", () => {
  assert.equal(wishTheme({ occasion: "birthday", theme: DEFAULT_THEME }), undefined);
  assert.deepEqual(wishTheme({ occasion: "custom" }), DEFAULT_THEME);
});

test("custom goes to the top, or just under a live festival", () => {
  const list = ["birthday", "newyear", "sorry", "custom"].map((id) => ({ id }));
  const ids = (festival: string | null): string[] =>
    withCustomFirst(list, festival).map((o) => o.id);
  assert.deepEqual(ids(null), ["custom", "birthday", "newyear", "sorry"]);
  assert.deepEqual(ids("newyear"), ["newyear", "custom", "birthday", "sorry"]);
  assert.deepEqual(withCustomFirst(list.slice(0, 3), "newyear"), list.slice(0, 3));
});
