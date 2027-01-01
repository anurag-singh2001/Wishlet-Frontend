import assert from "node:assert/strict";
import { test } from "node:test";
import { shareToInstagramStory } from "./share-story";

test("a cancelled share sheet is reported as not shared", async () => {
  globalThis.fetch = () => Promise.resolve(new Response("png"));
  let cancel = true;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      share: () =>
        cancel ? Promise.reject(new DOMException("closed", "AbortError")) : Promise.resolve(),
    },
  });
  assert.equal(await shareToInstagramStory("abc"), false);
  cancel = false;
  assert.equal(await shareToInstagramStory("abc"), true);
});
