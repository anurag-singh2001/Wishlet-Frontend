import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_THEME,
  MOODS,
  OCCASION_NAME_MAX,
  TITLE_MAX,
  toSafeTheme,
  type CustomTheme,
} from "./theme";
import { closingLine, wishLine } from "./wording";

/** Every field set to something other than its default. */
const VALID: CustomTheme = {
  occasionName: "Farewell",
  title: "We will miss you",
  ...MOODS.party,
  palette: "own",
  hue: 300,
  strength: 2,
  dark: true,
  amount: 5,
  titleSize: 1,
  align: "left",
  closing: "own",
  closingText: "Go team",
  pattern: "rangoli",
  photoShape: "arch",
  stickerSize: 2,
  stickerPlace: "corners",
};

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
    for (const wrong of [undefined, null, 6, -1, 2.5, 1e9, NaN, {}, "   ", ["rose"]]) {
      // A closing of their own without words is not kept.
      const expected: CustomTheme = { ...VALID, [key]: DEFAULT_THEME[key] };
      if (key === "closing" || key === "closingText") {
        expected.closing = DEFAULT_THEME.closing;
        delete expected.closingText;
      }
      // 6 is a fine hue.
      if (key === "hue" && wrong === 6) continue;
      assert.deepEqual(toSafeTheme({ ...VALID, [key]: wrong, extra: 1 }), expected, key);
    }
  }
  assert.equal(toSafeTheme({ ...VALID, palette: "neon" }).palette, DEFAULT_THEME.palette);
  assert.equal(toSafeTheme({ ...VALID, palette: "toString" }).palette, DEFAULT_THEME.palette);
  assert.equal(toSafeTheme({ ...VALID, hue: 360 }).hue, DEFAULT_THEME.hue);
});

test("a wish saved without the newer fields gets today's look", () => {
  const old = { occasionName: "Farewell", title: "We will miss you", ...MOODS.party };
  assert.deepEqual(toSafeTheme(old), { ...DEFAULT_THEME, ...old });
  assert.equal("closingText" in toSafeTheme({ ...old, closingText: "ignored" }), false);
});

test("the closing line gets a comma only when it needs one", () => {
  assert.equal(closingLine(DEFAULT_THEME), "With love,");
  assert.equal(closingLine({ closing: "none" }), "");
  assert.equal(closingLine({ closing: "own", closingText: "Go team!" }), "Go team!");
  assert.equal(closingLine({ closing: "own", closingText: "ढेर सारा प्यार" }), "ढेर सारा प्यार,");
});

test("text is trimmed and cut to the limit without breaking an emoji", () => {
  const long = toSafeTheme({ occasionName: ` ${"a".repeat(99)}`, title: "b".repeat(99) });
  assert.equal(long.occasionName, "a".repeat(OCCASION_NAME_MAX));
  assert.equal(long.title, "b".repeat(TITLE_MAX));
  const emoji = toSafeTheme({ title: `${"a".repeat(TITLE_MAX - 1)}🎉` });
  assert.equal(emoji.title, "a".repeat(TITLE_MAX - 1));
  assert.equal(toSafeTheme({ title: "विदाई" }).title, "विदाई");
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
