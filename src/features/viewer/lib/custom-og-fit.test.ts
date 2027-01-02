import assert from "node:assert/strict";
import { test } from "node:test";
import { toSafeTheme } from "@/features/templates/custom/theme";
import { estimate } from "@/features/templates/custom/word-fit";
import { fitOg, OG_ROOM, ogHeight } from "./custom-og-fit";

test("the longest wish stays inside the link image", () => {
  const theme = toSafeTheme({
    title: "Thank you for thirty wonderful years now",
    font: "bold",
    titleSize: 5,
    stickerSize: 5,
    stickerPlace: "three",
  });
  const measure = estimate("bold");
  const name = "Mr. Venkataraman Subramanian Iyer";
  const fit = fitOg(theme, name, measure);
  assert.ok(ogHeight(theme, name, fit, measure) <= OG_ROOM);
});

test("an everyday wish keeps its sizes", () => {
  const fit = fitOg(toSafeTheme({ title: "We will miss you" }), "Priya", estimate("handwritten"));
  assert.deepEqual([fit.stickerHeight, fit.titleSize, fit.nameSize], [120, 86, 48]);
});
