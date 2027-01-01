import assert from "node:assert/strict";
import { test } from "node:test";
import type { BuilderState } from "../types";
import { DRAFT_MAX_AGE_MS, isBlank, parseDraft, serializeDraft, type Draft } from "./draft";

const NOW = 1_800_000_000_000;
const state: BuilderState = {
  occasion: "birthday",
  templateId: "birthday-minimal",
  recipientName: "Asha",
  senderName: "Ravi",
  message: "Happy birthday",
  photos: ["https://res.cloudinary.com/x/a.jpg"],
  photoPublicId: "a",
};
const draft: Draft = { savedAt: NOW, owner: "u1", step: 3, link: "", state };
const read = (value: Partial<Draft>, owner: string | null = "u1", now = NOW): Draft | null =>
  parseDraft(serializeDraft({ ...draft, ...value }), now, owner);

test("a draft comes back as it was typed", () => {
  const back = read({});
  assert.equal(back?.step, 3);
  assert.deepEqual(back?.state, { ...state, reactionsEnabled: true });
});

test("corrupt and old-shaped drafts are ignored", () => {
  const bad = [
    null,
    "",
    "{oops",
    "null",
    "[]",
    JSON.stringify(state),
    JSON.stringify({ ...draft, v: 0 }),
    JSON.stringify({ ...draft, v: 1, step: 9 }),
    JSON.stringify({ ...draft, v: 1, state: { ...state, message: 4 } }),
    JSON.stringify({ ...draft, v: 1, state: { ...state, photos: "x" } }),
  ];
  for (const raw of bad) assert.equal(parseDraft(raw, NOW, "u1"), null, String(raw));
});

test("a draft lasts seven days", () => {
  assert.ok(read({}, "u1", NOW + DRAFT_MAX_AGE_MS));
  assert.equal(read({}, "u1", NOW + DRAFT_MAX_AGE_MS + 1), null);
});

test("another account does not see the draft; one from before sign-in survives it", () => {
  assert.equal(read({}, "u2"), null);
  assert.equal(read({}, null), null);
  assert.ok(read({ owner: null }, "u2"));
});

test("local photo and voice addresses are not saved", () => {
  const voice = { url: "blob:http://x/2", publicId: "v", duration: 3 };
  for (const url of ["blob:http://x/1", "data:image/png;base64,AA"]) {
    const raw = serializeDraft({ ...draft, state: { ...state, photos: [url], voice } });
    assert.ok(!raw.includes("blob:") && !raw.includes("data:") && !raw.includes("photoPublicId"));
  }
});

test("an empty form is not worth keeping", () => {
  assert.equal(isBlank(state), false);
  const empty = { ...state, occasion: "", recipientName: "", senderName: "", message: "" };
  assert.equal(isBlank({ ...empty, photos: [] }), true);
});

test("the keep choice is saved; a passed date or an old draft gives the default", () => {
  assert.deepEqual(read({ state: { ...state, keep: { choice: "30", date: "" } } })?.state.keep, {
    choice: "30",
    date: "",
  });
  const passed = { ...state, keep: { choice: "date" as const, date: "2000-01-01" } };
  assert.deepEqual(read({ state: passed })?.state.keep, { choice: "7", date: "" });
  assert.equal(read({})?.state.keep, undefined);
});
