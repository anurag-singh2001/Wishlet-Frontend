import assert from "node:assert/strict";
import { test } from "node:test";
import { QUICK_CHOICES } from "./custom-wish";
import { suggestionsFor } from "./message-suggestions";

test("each quick choice has its own ideas with unique ids", () => {
  const general = suggestionsFor("custom");
  const ids = general.map((s) => s.id);
  for (const choice of QUICK_CHOICES) {
    const own = suggestionsFor("custom", ` ${choice.label.toUpperCase()} `);
    assert.ok(own.length >= 3 && own.length <= 4, choice.id);
    assert.notDeepEqual(own, general);
    ids.push(...own.map((s) => s.id));
  }
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => /^[a-z0-9-]+$/.test(id)));
});

test("typed occasions keep the general ideas, and other occasions ignore the name", () => {
  assert.deepEqual(suggestionsFor("custom", "Rahul's first job"), suggestionsFor("custom"));
  assert.equal(suggestionsFor("custom", "toString").length, 4);
  assert.deepEqual(suggestionsFor("birthday", "Holi"), suggestionsFor("birthday"));
});
