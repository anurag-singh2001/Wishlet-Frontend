import assert from "node:assert/strict";
import { test } from "node:test";
import { CUSTOM_SEEDS } from "../../../../scripts/mock-api/seed-custom";
import { toSafeTheme } from "../custom/theme";
import { fitStory, STORY, storyHeight, type StoryWords } from "./custom-canvas-fit";
import { titleSize } from "./custom-canvas-text";

const words = (hasPhoto = true): StoryWords => ({
  recipientName: "Mr. Venkataraman Subramanian",
  senderName: "Your whole team",
  message: "word ".repeat(120),
  hasPhoto,
});

const longest = toSafeTheme({
  title: "Thank you for thirty wonderful years now",
  font: "bold",
  titleSize: 5,
  stickerSize: 5,
  stickerPlace: "three",
  photoShape: "arch",
});

test("a wish without bigger choices keeps today's sizes", () => {
  const theme = toSafeTheme({ title: "xxxx ".repeat(8) });
  const fit = fitStory(theme, words());
  assert.equal(fit.titleSize, titleSize(theme.title, theme.font));
  assert.deepEqual([fit.stickerHeight, fit.photoSize, fit.padTop], [150, 390, 80]);
  assert.equal([...fit.message].length, 200);
});

test("the longest wish fits, shrinking the heading before any text is cut", () => {
  const fit = fitStory(longest, words());
  assert.ok(storyHeight(longest, words(), fit) <= STORY.height - fit.padTop - fit.padBottom);
  assert.ok(fit.titleSize < Math.round(titleSize(longest.title, "bold") * 1.35));
  assert.equal([...fit.message].length, 200);
});

test("every sample wish fits", () => {
  for (const seed of CUSTOM_SEEDS) {
    const theme = toSafeTheme(seed.theme);
    const given = {
      recipientName: seed.to,
      senderName: seed.from,
      message: seed.message,
      hasPhoto: seed.photo,
    };
    const fit = fitStory(theme, given);
    const room = STORY.height - fit.padTop - fit.padBottom;
    assert.ok(storyHeight(theme, given, fit) <= room, seed.slug);
  }
});
