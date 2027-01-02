import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, PALETTES, themeColours, type ColourChoice } from "./colours";
import { DEFAULT_THEME, PATTERN_IDS, READY_PALETTE_IDS, type Level } from "./theme";

const STRENGTHS: Level[] = [1, 2, 3, 4, 5];

function assertReadable(choice: ColourChoice): void {
  const { background, accent, text, far, pattern } = themeColours(choice);
  const behind = choice.pattern === "plain" ? [background, far] : [background, pattern, far];
  for (const on of behind) {
    assert.ok(contrast(accent, on) >= 4.5, `accent on ${on}: ${JSON.stringify(choice)}`);
    assert.ok(contrast(text, on) >= 4.5, `text on ${on}: ${JSON.stringify(choice)}`);
  }
}

test("words are readable with every hue, strength, card and pattern", () => {
  for (let hue = 0; hue < 360; hue += 3) {
    for (const strength of STRENGTHS) {
      for (const dark of [false, true]) {
        for (const pattern of PATTERN_IDS) {
          assertReadable({ palette: "own", hue, strength, dark, pattern });
        }
      }
    }
  }
});

test("words are readable with every ready set and pattern", () => {
  for (const palette of READY_PALETTE_IDS) {
    for (const pattern of PATTERN_IDS) assertReadable({ ...DEFAULT_THEME, palette, pattern });
  }
});

test("ready sets on a plain card keep their colours, except sunset's accent", () => {
  for (const palette of READY_PALETTE_IDS) {
    const { background, accent, text, soft } = themeColours({ ...DEFAULT_THEME, palette });
    const expected = PALETTES[palette];
    assert.deepEqual(
      [background, text, soft],
      [expected.background, expected.text, expected.soft],
      palette,
    );
    // Sunset's orange was only 4.0 to 1 where the glow is strongest.
    if (palette === "sunset") assert.equal(accent, "#AB390A");
    else assert.equal(accent, expected.accent, palette);
  }
});
