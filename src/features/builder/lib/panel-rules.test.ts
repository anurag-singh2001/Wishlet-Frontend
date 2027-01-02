import assert from "node:assert/strict";
import { test } from "node:test";
import { CARD_PARTS } from "@/features/templates/custom/parts";
import { DEFAULT_THEME, type CustomTheme } from "@/features/templates/custom/theme";
import { LOOK_NAMES } from "@/lib/insights/contract";
import { changedChoices } from "./changed-choices";
import { applyQuickChoice, newCustomTheme, QUICK_CHOICES, startLook } from "./custom-wish";
import { parseDraft, serializeDraft, type Draft } from "./draft";
import { PANEL_MOODS } from "./panel-moods";
import { PART_TAB, TAB_PART, TABS, tabForKey } from "./panel-tabs";
import { matchedTheme } from "./match-photo";
import { photoColour } from "./photo-colour";
import { createThemeSession } from "./theme-session";
import { createTouchGuard } from "./touch-guard";
import {
  DRAG_KEY,
  EMPTY_HISTORY,
  GROUP_MS,
  HISTORY_MAX,
  recordChange,
  sealHistory,
  undoChange,
} from "./theme-history";

const base: CustomTheme = { ...newCustomTheme(), occasionName: "Farewell" };
const titled = (title: string): CustomTheme => ({ ...base, title });

test("typing groups into one step until there is a pause", () => {
  let history = recordChange(EMPTY_HISTORY, titled("a"), "heading", 1000);
  history = recordChange(history, titled("ab"), "heading", 1200);
  assert.equal(history.past.length, 1);
  history = recordChange(history, titled("abc"), "heading", 1200 + GROUP_MS);
  assert.equal(history.past.length, 2);
});

test("one drag is one step however long it takes, and the next drag is another", () => {
  let history = recordChange(EMPTY_HISTORY, base, `${DRAG_KEY}1`, 0);
  history = recordChange(history, { ...base, hue: 10 }, `${DRAG_KEY}1`, 60_000);
  assert.equal(history.past.length, 1);
  history = recordChange(history, { ...base, hue: 20 }, `${DRAG_KEY}2`, 60_001);
  assert.equal(history.past.length, 2);
});

test("a drag that ends where it began leaves no step", () => {
  const history = recordChange(EMPTY_HISTORY, base, `${DRAG_KEY}1`, 0);
  assert.equal(sealHistory(history, { ...base }).past.length, 0);
});

test("changes without a key are each a step, up to the maximum", () => {
  let history = EMPTY_HISTORY;
  for (let i = 0; i < HISTORY_MAX + 5; i++) history = recordChange(history, base, null, 0);
  assert.equal(history.past.length, HISTORY_MAX);
});

test("undo goes back one step and never changes the occasion", () => {
  const history = recordChange(EMPTY_HISTORY, { ...base, occasionName: "Holi" }, null, 0);
  const back = undoChange(history, { ...base, title: "New" });
  assert.equal(back?.theme.title, base.title);
  assert.equal(back?.theme.occasionName, "Farewell");
  assert.equal(undoChange(EMPTY_HISTORY, base), null);
});

test("start again restores the occasion's look and keeps the words", () => {
  const mine: CustomTheme = {
    ...base,
    ...PANEL_MOODS.festive,
    title: "Mine",
    closing: "own",
    closingText: "Team",
    titleSize: 5,
  };
  const again = startLook(mine);
  assert.equal(again.palette, PANEL_MOODS.calm.palette);
  assert.equal(again.titleSize, 3);
  assert.deepEqual([again.title, again.closing, again.closingText], ["Mine", "own", "Team"]);
});

test("an untouched quick choice counts as no change", () => {
  for (const choice of QUICK_CHOICES) {
    assert.deepEqual(changedChoices(applyQuickChoice(newCustomTheme(), choice)), []);
  }
});

test("changed choices are names from the contract, never values", () => {
  const changed = changedChoices({
    ...base,
    ...PANEL_MOODS.cute,
    title: "Secret words",
    closing: "own",
    closingText: "More secrets",
    palette: "own",
    hue: 3,
    strength: 1,
    dark: true,
    align: "left",
    titleSize: 1,
    amount: 5,
    stickerSize: 5,
    stickerPlace: "corners",
  });
  assert.ok(changed.every((name) => LOOK_NAMES.includes(name)));
  assert.equal(new Set(changed).size, changed.length);
  assert.ok(["heading", "closing", "hue", "palette"].every((name) => changed.includes(name)));
  assert.deepEqual(changedChoices({ ...base, ...PANEL_MOODS.party }).includes("mood"), true);
  // A hue left over from a colour that is no longer used is not a change.
  assert.deepEqual(changedChoices({ ...base, hue: 3 }), []);
});

test("tabs move with the arrows, Home and End, and every part has its tab", () => {
  assert.equal(tabForKey("Look", "ArrowLeft"), "Motion");
  assert.equal(tabForKey("Motion", "ArrowRight"), "Look");
  assert.equal(tabForKey("Card", "Home"), "Look");
  assert.equal(tabForKey("Card", "End"), "Motion");
  assert.equal(tabForKey("Card", "a"), null);
  assert.ok(CARD_PARTS.every((part) => TABS.includes(PART_TAB[part])));
  assert.ok(TABS.every((tab) => CARD_PARTS.includes(TAB_PART[tab])));
});

const pixels = (rgba: number[], count = 1600): number[] =>
  Array.from({ length: count }, () => rgba).flat();

test("the photo's main colour is found", () => {
  const blue = photoColour(pixels([20, 60, 220, 255]));
  assert.ok(blue.hue > 200 && blue.hue < 250);
  assert.ok(blue.strength >= 4);
});

test("grey and see-through photos give a soft colour", () => {
  assert.deepEqual(photoColour(pixels([128, 130, 129, 255])), { hue: 220, strength: 1 });
  assert.deepEqual(photoColour(pixels([255, 0, 0, 0])), { hue: 220, strength: 1 });
});

test("a finger that scrolls leaves the slider alone", () => {
  const guard = createTouchGuard();
  guard.down(100, 100);
  assert.equal(guard.input(5), null);
  assert.equal(guard.move(101, 130), null);
  guard.cancel();
  assert.equal(guard.up(), null);
});

test("a sideways drag or a tap moves the slider, and a mouse is never held", () => {
  const guard = createTouchGuard();
  assert.equal(guard.input(2), 2);
  guard.down(100, 100);
  guard.input(3);
  assert.equal(guard.move(120, 102), 3);
  assert.equal(guard.input(4), 4);
  guard.down(100, 100);
  guard.input(5);
  assert.equal(guard.up(), 5);
});

const draft = (theme: unknown): Draft => ({
  savedAt: 0,
  owner: null,
  step: 2,
  link: "",
  state: {
    occasion: "custom",
    templateId: "custom-canvas",
    recipientName: "",
    senderName: "",
    message: "",
    photos: [],
    theme: theme as CustomTheme,
  },
});
const restored = (theme: unknown): CustomTheme | undefined =>
  parseDraft(serializeDraft(draft(theme)), 0, null)?.state.theme;

test("new choices and an unfinished closing line survive a draft", () => {
  const theme = { ...base, pattern: "stars", closing: "own", closingText: "", titleSize: 5 };
  assert.equal(restored(theme)?.pattern, "stars");
  assert.equal(restored(theme)?.titleSize, 5);
  assert.equal(restored(theme)?.closing, "own");
});

test("an old draft without the new fields gets the defaults", () => {
  const old = { occasionName: "Holi", title: "Hi", palette: "rose", effect: "snow" };
  assert.equal(restored(old)?.pattern, DEFAULT_THEME.pattern);
  assert.equal(restored(old)?.palette, "rose");
});

test("a tap that changes and seals at once can be undone", () => {
  const session = createThemeSession(base);
  session.change({ hue: 20 }, `${DRAG_KEY}1`, 0);
  session.seal();
  assert.equal(session.canUndo(), true);
  assert.equal(session.undo()?.hue, base.hue);
});

test("a sealed drag that came back leaves no step, and outside changes are seen", () => {
  const session = createThemeSession(base);
  session.change({ hue: 20 }, `${DRAG_KEY}1`, 0);
  session.change({ hue: base.hue }, `${DRAG_KEY}1`, 1);
  session.seal();
  assert.equal(session.canUndo(), false);
  session.sync({ ...base, title: "From elsewhere" });
  assert.equal(session.change({ hue: 5 }, null, 2).title, "From elsewhere");
});

test("a typed occasion name is compared with the look that was applied", () => {
  const typed = { ...newCustomTheme(), occasionName: "Holi" };
  assert.deepEqual(changedChoices(typed), []);
  assert.equal(startLook(typed).palette, PANEL_MOODS.calm.palette);
  const picked = applyQuickChoice(newCustomTheme(), QUICK_CHOICES[3]);
  const renamed = { ...picked, occasionName: "Colour day" };
  assert.deepEqual(changedChoices(renamed), []);
  assert.equal(startLook(renamed).palette, PANEL_MOODS.party.palette);
});

test("the applied look survives a draft; older drafts go by the name", () => {
  const picked = applyQuickChoice(newCustomTheme(), QUICK_CHOICES[3]);
  assert.equal(parseDraft(serializeDraft(draft(picked)), 0, null)?.state.theme?.baseLook, "holi");
  const old = parseDraft(serializeDraft(draft({ ...picked, baseLook: "my words" })), 0, null);
  assert.equal(old?.state.theme?.baseLook, undefined);
  assert.equal(startLook(old!.state.theme!).palette, PANEL_MOODS.party.palette);
});

test("a late photo colour uses the newest theme and never a removed photo", () => {
  const first = new Blob(["a"]);
  const colour = { hue: 200, strength: 3 } as const;
  const newest = { ...base, title: "Typed meanwhile" };
  const next = matchedTheme(first, colour, { file: first, theme: newest });
  assert.deepEqual([next?.title, next?.hue, next?.palette], ["Typed meanwhile", 200, "own"]);
  assert.equal(matchedTheme(first, colour, { file: null, theme: newest }), null);
  assert.equal(matchedTheme(first, colour, { file: new Blob(["b"]), theme: newest }), null);
});
