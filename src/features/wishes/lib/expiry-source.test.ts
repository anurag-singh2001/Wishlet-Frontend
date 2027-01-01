import assert from "node:assert/strict";
import { test } from "node:test";
import { isOver, resolveEnd, saysGone, shownEnd } from "./expiry-source";
import { newestOpen } from "./newest";

const NOW = Date.parse("2027-01-10T00:00:00Z");
const past = "2027-01-09T00:00:00.000Z";
const later = "2027-02-01T00:00:00.000Z";

test("the server's date wins over the saved one", () => {
  const extended = resolveEnd({ saved: past, stats: { expiresAt: later } });
  assert.deepEqual(extended, { expiresAt: later, confirmed: true });
  assert.equal(
    resolveEnd({ saved: later, summary: { expiresAt: past }, stats: { expiresAt: later } })
      .expiresAt,
    past,
  );
  assert.deepEqual(resolveEnd({ saved: past, stats: { expiresAt: null } }), {
    expiresAt: undefined,
    confirmed: true,
  });
});

test("a saved date alone never ends a wish", () => {
  const unknown = resolveEnd({ saved: past });
  assert.equal(isOver(unknown, NOW), false);
  assert.equal(shownEnd(unknown, NOW), undefined);
  assert.equal(shownEnd(resolveEnd({ saved: later }), NOW), later);
  assert.equal(isOver(resolveEnd({ stats: { expiresAt: past } }), NOW), true);
});

test("only 'ended' or 'gone' answers count, not a refusal or a network error", () => {
  assert.equal(saysGone(new Error("EXPIRED")), true);
  assert.equal(saysGone(new Error("NOT_FOUND")), true);
  assert.equal(saysGone(new Error("FORBIDDEN")), false);
  assert.equal(saysGone(new TypeError("Failed to fetch")), false);
});

test("the newest list keeps wishes whose saved date has passed", () => {
  const wishes = [
    { createdAt: "2", expiresAt: past },
    { createdAt: "1", expiresAt: past, summary: { expiresAt: past } },
  ];
  assert.deepEqual(newestOpen(wishes, 3, NOW), [wishes[0]]);
});
