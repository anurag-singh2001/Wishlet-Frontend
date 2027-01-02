import assert from "node:assert/strict";
import { test } from "node:test";
import type { Draft } from "./draft";
import { INITIAL_STATE, startBuilder } from "./start";

const occasions = [
  { id: "birthday", kind: "core" as const },
  { id: "diwali", kind: "festival" as const },
  { id: "custom", kind: "core" as const },
];
const designsFor = (occasion: string): { id: string }[] => [
  { id: `${occasion}-a` },
  { id: `${occasion}-b` },
];
const draft: Draft = {
  savedAt: 0,
  owner: null,
  step: 3,
  link: "",
  state: { ...INITIAL_STATE, occasion: "birthday", templateId: "birthday-b", message: "Hi" },
};
const start = (
  occasion: string,
  extra: {
    draft?: Draft | null;
    template?: string;
    revisit?: boolean;
    offered?: string[] | null;
  } = {},
) =>
  startBuilder({
    draft: extra.draft === undefined ? draft : extra.draft,
    link: { occasion, template: extra.template ?? null },
    revisit: extra.revisit ?? false,
    occasions,
    offered: extra.offered ?? null,
    designsFor,
  });

test("the draft comes back without a link, or with a link for its occasion", () => {
  for (const occasion of ["", "birthday"]) {
    const result = start(occasion);
    assert.equal(result.restored, true);
    assert.equal(result.step, 3);
    assert.equal(result.state.message, "Hi");
  }
  assert.equal(start("birthday", { template: "birthday-a" }).state.templateId, "birthday-a");
});

test("a link for another occasion starts fresh", () => {
  const result = start("diwali");
  assert.equal(result.restored, false);
  assert.equal(result.step, 2);
  assert.equal(result.state.message, "");
  assert.equal(result.state.audience, "group");
  assert.equal(result.state.templateId, "diwali-a");
  assert.equal(start("custom").step, 1);
  assert.equal(start("nonsense").restored, false);
});

test("a refresh keeps what was typed under that link, and nothing older", () => {
  const typed = { ...draft, link: "diwali" };
  assert.equal(start("diwali", { revisit: true, draft: typed }).state.message, "Hi");
  assert.equal(start("diwali", { draft: typed }).restored, false);
  assert.equal(start("diwali", { revisit: true }).restored, false);
});

test("a design that is gone sends the draft back to step 2", () => {
  const old = { ...draft, state: { ...draft.state, templateId: "removed" } };
  const result = start("", { draft: old });
  assert.equal(result.state.templateId, "");
  assert.equal(result.step, 2);
});

test("a draft for an occasion no longer offered is not brought back", () => {
  assert.equal(start("", { offered: ["diwali"] }).restored, false);
  assert.equal(start("", { offered: ["birthday"] }).restored, true);
  // Still loading, or the config failed: keep it.
  assert.equal(start("", { offered: null }).restored, true);
});

test("with no draft and no link the builder starts at step 1", () => {
  assert.deepEqual(start("", { draft: null }), {
    step: 1,
    state: INITIAL_STATE,
    restored: false,
  });
});
