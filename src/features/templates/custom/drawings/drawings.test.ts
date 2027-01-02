import assert from "node:assert/strict";
import { test } from "node:test";
import { PATTERN_IDS, STICKER_IDS } from "../theme";
import { patternTile } from "./patterns";
import { stickerHeights, stickerRatio, stickerShape } from "./stickers";

// Satori makes a layer for every `opacity`, which slows an image tenfold.
const OPACITY = /(^|[^-])opacity=/;

test("every sticker and pattern draws in the given colours without opacity", () => {
  for (const id of STICKER_IDS) {
    const { body, w, h } = stickerShape(id, "#111111", "#222222");
    assert.ok(w > 0 && h > 0 && body.includes("#111111"), id);
    assert.doesNotMatch(body, OPACITY, id);
  }
  for (const id of PATTERN_IDS) {
    const tile = patternTile(id, "#333333");
    if (id === "plain") assert.equal(tile, null);
    else {
      assert.ok(tile?.body.includes("#333333"), id);
      assert.doesNotMatch(tile?.body ?? "", OPACITY, id);
    }
  }
});

test("a row of three always fits its width", () => {
  for (const id of STICKER_IDS) {
    const heights = stickerHeights(id, "three", 132, 300, 10);
    const width = heights.reduce((sum, h) => sum + h * stickerRatio(id), 20);
    assert.equal(heights.length, 3);
    assert.ok(width <= 300, `${id} ${width}`);
  }
  assert.deepEqual(stickerHeights("heart", "one", 84, 300, 10), [84]);
  assert.equal(stickerHeights("heart", "corners", 84, 300, 10).length, 4);
});
