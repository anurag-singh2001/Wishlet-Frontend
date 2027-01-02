import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, themeColours } from "@/features/templates/custom/colours";
import { toSafeTheme, type CustomTheme } from "@/features/templates/custom/theme";
import type { BuilderTheme } from "../types";
import { newCustomTheme, surpriseLook } from "./custom-wish";
import { PANEL_MOODS } from "./panel-moods";
import { photoColour } from "./photo-colour";
import { SURPRISE_LOOKS } from "./surprise-looks";

/** A repeatable random source. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

/** What is saved is what was made: nothing is outside the limits shared with the backend. */
function assertSafe(theme: BuilderTheme): void {
  const sent: BuilderTheme = { ...theme };
  // Stays on the device: the safe theme, which is what is sent, must not have it.
  delete sent.baseLook;
  assert.deepEqual(toSafeTheme(theme), sent);
  const { accent, text, background, far } = themeColours(theme);
  for (const behind of [background, far]) {
    assert.ok(contrast(accent, behind) >= 4.5);
    assert.ok(contrast(text, behind) >= 4.5);
  }
}

const start: CustomTheme = { ...newCustomTheme(), occasionName: "Holi", title: "Keep me" };

test("every mood is within the limits and readable", () => {
  Object.values(PANEL_MOODS).forEach((mood) => assertSafe({ ...start, ...mood }));
});

test("surprise me is always valid and keeps the words, sizes and occasion", () => {
  const random = seeded(7);
  let theme: CustomTheme = { ...start, titleSize: 5, closing: "good-luck" };
  let own = 0;
  for (let i = 0; i < 600; i++) {
    const next = surpriseLook(theme, random);
    assertSafe(next);
    assert.notDeepEqual(next, theme);
    for (const kept of ["title", "occasionName", "closing", "titleSize", "align"] as const) {
      assert.equal(next[kept], theme[kept]);
    }
    if (next.palette === "own") own += 1;
    theme = next;
  }
  assert.ok(own > 0);
});

test("every surprise hue is within the colour wheel", () => {
  for (const { hues } of SURPRISE_LOOKS) assert.ok(hues[0] >= 0 && hues[1] <= 359);
});

test("matched photo colours are valid and readable, light and dark", () => {
  const random = seeded(11);
  for (let i = 0; i < 200; i++) {
    const rgba = [random() * 255, random() * 255, random() * 255, 255].map(Math.round);
    const colour = photoColour(Array.from({ length: 100 }, () => rgba).flat());
    for (const dark of [false, true]) {
      assertSafe({ ...start, ...colour, palette: "own", dark, pattern: "dots" });
    }
  }
});
