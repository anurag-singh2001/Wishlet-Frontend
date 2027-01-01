import assert from "node:assert/strict";
import { test } from "node:test";
import { editForm, isWithdrawn, shouldSaveDraft } from "./form";
import { INITIAL_STATE } from "./start";

const opened = { state: INITIAL_STATE, step: 1 as const };

test("what the builder fills in by itself does not replace a draft", () => {
  const form = editForm({ state: INITIAL_STATE, touched: false }, { occasion: "custom" }, false);
  assert.equal(form.touched, false);
  const now = { state: form.state, step: 1 as const };
  assert.equal(
    shouldSaveDraft({ touched: false, restored: false, saved: false, now, opened }),
    false,
  );
});

test("what the visitor does is saved, and stays counted", () => {
  const typed = editForm({ state: INITIAL_STATE, touched: false }, { message: "Hi" }, true);
  assert.equal(editForm(typed, { occasion: "custom" }, false).touched, true);
  const now = { state: typed.state, step: 1 as const };
  assert.ok(shouldSaveDraft({ touched: true, restored: false, saved: false, now, opened }));
});

test("only opening a restored draft does not save it again; moving a step does", () => {
  const input = { touched: false, restored: true, saved: false, opened };
  assert.equal(shouldSaveDraft({ ...input, now: opened }), false);
  assert.ok(shouldSaveDraft({ ...input, now: { state: INITIAL_STATE, step: 2 } }));
});

test("a draft is withdrawn only when the real config lacks its occasion", () => {
  const draft = { ...INITIAL_STATE, occasion: "diwali" };
  assert.equal(isWithdrawn(draft, draft, null), false);
  assert.equal(isWithdrawn(draft, draft, ["diwali", "birthday"]), false);
  assert.equal(isWithdrawn(draft, draft, ["birthday"]), true);
  assert.equal(isWithdrawn({ ...draft, message: "typed" }, draft, ["birthday"]), false);
});
