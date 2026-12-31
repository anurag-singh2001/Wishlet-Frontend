import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_THEME,
  MOODS,
  OCCASION_NAME_MAX,
  PALETTES,
  TITLE_MAX,
  toSafeTheme,
  wishLine,
  type CustomTheme,
} from "./theme";

const VALID: CustomTheme = { occasionName: "Farewell", title: "We will miss you", ...MOODS.party };

/** WCAG 2 contrast ratio of two #RRGGBB colours. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("keeps a valid theme and every mood as they are", () => {
  assert.deepEqual(toSafeTheme(VALID), VALID);
  for (const mood of Object.values(MOODS)) {
    assert.deepEqual(toSafeTheme({ ...VALID, ...mood }), { ...VALID, ...mood });
  }
});

test("missing or non-object themes become the default", () => {
  for (const value of [undefined, null, "sunset", 7, [], {}]) {
    assert.deepEqual(toSafeTheme(value), DEFAULT_THEME);
  }
});

test("each wrong value falls back alone and unknown keys are dropped", () => {
  for (const key of Object.keys(VALID) as (keyof CustomTheme)[]) {
    for (const wrong of [undefined, null, 5, {}, "   ", ["rose"]]) {
      const expected = { ...VALID, [key]: DEFAULT_THEME[key] };
      assert.deepEqual(toSafeTheme({ ...VALID, [key]: wrong, extra: 1 }), expected, key);
    }
  }
  assert.equal(toSafeTheme({ ...VALID, palette: "neon" }).palette, DEFAULT_THEME.palette);
  assert.equal(toSafeTheme({ ...VALID, palette: "toString" }).palette, DEFAULT_THEME.palette);
});

test("text is trimmed and cut to the limit without breaking an emoji", () => {
  const long = toSafeTheme({ occasionName: ` ${"a".repeat(99)}`, title: "b".repeat(99) });
  assert.equal(long.occasionName, "a".repeat(OCCASION_NAME_MAX));
  assert.equal(long.title, "b".repeat(TITLE_MAX));
  const emoji = toSafeTheme({ title: `${"a".repeat(TITLE_MAX - 1)}🎉` });
  assert.equal(emoji.title, "a".repeat(TITLE_MAX - 1));
  assert.equal(toSafeTheme({ title: "विदाई" }).title, "विदाई");
});

test("text and accent are readable on every background", () => {
  for (const [id, { background, accent, text }] of Object.entries(PALETTES)) {
    assert.ok(contrast(text, background) >= 4.5, `${id} text`);
    assert.ok(contrast(accent, background) >= 4.5, `${id} accent`);
  }
});

test("the cover line reads naturally", () => {
  assert.equal(wishLine("Farewell"), "A farewell wish for you");
  assert.equal(wishLine("Holi"), "A Holi wish for you");
  assert.equal(wishLine("Eid"), "An Eid wish for you");
  assert.equal(wishLine("Rahul's first job"), "Rahul's first job: a wish for you");
  assert.equal(wishLine(DEFAULT_THEME.occasionName), "A special wish for you");
  assert.equal(wishLine("Fête"), "A Fête wish for you");
  for (const name of ["विदाई", "नई शुरुआत", "Holi होली"]) {
    assert.equal(wishLine(name), `${name}: a wish for you`);
  }
});
