import assert from "node:assert/strict";
import { test } from "node:test";
import { customLinkTitle } from "./custom-title";

test("the link title uses the theme's title and the recipient", () => {
  assert.equal(customLinkTitle({ title: "Bon voyage" }, "Priya"), "✨ Bon voyage · For Priya");
  assert.equal(customLinkTitle(undefined, "you"), "✨ A special wish · For you");
});
