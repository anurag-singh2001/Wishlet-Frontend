import assert from "node:assert/strict";
import { test } from "node:test";
import type { BuilderState, BuilderStep } from "../types";
import { markStep, planMount, planPop, reachableStep, readStepEntry } from "./step-history";

const blank: BuilderState = {
  occasion: "",
  templateId: "",
  recipientName: "",
  senderName: "",
  message: "",
  photos: [],
};
const ready = { ...blank, occasion: "birthday", templateId: "birthday-minimal" };

const pop = (
  step: BuilderStep | null,
  current: BuilderStep,
  extra: Partial<Parameters<typeof planPop>[0]> = {},
) =>
  planPop({
    entry: step ? { step, run: "a" } : null,
    run: "a",
    current,
    state: ready,
    onBuilder: true,
    created: false,
    ...extra,
  });

test("history entries keep what is already there and ignore bad marks", () => {
  const marked = markStep({ __NA: true }, { step: 2, run: "a" });
  assert.equal(marked.__NA, true);
  assert.deepEqual(readStepEntry(marked), { step: 2, run: "a" });
  assert.equal(readStepEntry(null), null);
  assert.equal(readStepEntry({ wishletStep: 7, wishletRun: "a" }), null);
});

test("a step needs the choices before it", () => {
  assert.equal(reachableStep(3, blank), 1);
  assert.equal(reachableStep(3, { ...ready, templateId: "" }), 2);
  assert.equal(reachableStep(3, ready), 3);
  assert.equal(reachableStep(2, { ...ready, occasion: "custom" }), 1);
});

test("a fresh visit adds an entry for each step it starts on", () => {
  assert.deepEqual(planMount(null, 1, blank), { step: 1, replace: 1, push: [], correct: 0 });
  assert.deepEqual(planMount(null, 2, ready).push, [2]);
  assert.deepEqual(planMount(null, 3, ready).push, [2, 3]);
});

test("a refresh follows the entry and adds nothing", () => {
  const entry = { step: 3 as const, run: "a" };
  assert.deepEqual(planMount(entry, 1, ready), { step: 3, replace: null, push: [], correct: 0 });
  assert.deepEqual(planMount(entry, 1, blank), { step: 1, replace: null, push: [], correct: -2 });
});

test("Back walks 3, 2, 1 and reports leaving the details once", () => {
  assert.deepEqual(pop(2, 3), { type: "show", step: 2, correct: 0, leftDetails: true });
  assert.deepEqual(pop(1, 2), { type: "show", step: 1, correct: 0, leftDetails: false });
  assert.deepEqual(pop(null, 3, { onBuilder: false }), {
    type: "show",
    step: 3,
    correct: 0,
    leftDetails: true,
  });
  assert.deepEqual(pop(null, 2, { onBuilder: false }), { type: "stay" });
});

test("Forward moves on only as far as the choices allow", () => {
  assert.deepEqual(pop(3, 2), { type: "show", step: 3, correct: 0, leftDetails: false });
  const plan = pop(3, 1, { state: blank });
  assert.deepEqual(plan, { type: "show", step: 1, correct: -2, leftDetails: false });
});

test("after the wish is made history does not bring the form back", () => {
  assert.deepEqual(pop(2, 1, { created: true }), { type: "stay" });
  assert.deepEqual(pop(null, 3, { created: true, onBuilder: false }), { type: "stay" });
});

test("entries from an earlier visit are passed over", () => {
  assert.deepEqual(pop(2, 2, { run: "b" }), { type: "skip" });
});
