import assert from "node:assert/strict";
import { test } from "node:test";
import { TEMPLATES } from "../../../scripts/mock-api/catalog";
import { cleanEvent, cleanVisit, TEMPLATE_IDS, type Batch } from "./contract";
import { MAX_WAITING } from "./queue";
import type { PageInfo } from "./source";
import { createTracker, NO_INSIGHTS_KEY, VISIT_IDLE_MS } from "./tracker";

function memory(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  } as unknown as Storage;
}

const blocked = (): Storage => {
  throw new Error("SecurityError");
};

interface World {
  local: () => Storage;
  session: () => Storage;
  page: PageInfo;
  sent: Batch[];
  clock: number;
  timers: { fn: () => void; at: number }[];
  signedIn: boolean;
}

function world(over: Partial<World> = {}): World {
  const local = memory();
  const session = memory();
  return {
    local: () => local,
    session: () => session,
    page: {
      pathname: "/",
      search: "",
      origin: "https://wishlet.co.in",
      referrer: "https://www.instagram.com/",
      userAgent: "test",
      isApp: false,
    },
    sent: [],
    clock: Date.parse("2027-01-01T10:00:00Z"),
    timers: [],
    signedIn: false,
    ...over,
  };
}

/** A new tracker is what a full page load gives. */
const load = (w: World) =>
  createTracker({
    local: w.local,
    session: w.session,
    now: () => w.clock,
    page: () => w.page,
    send: (body) => w.sent.push(JSON.parse(body) as Batch),
    timer: (fn, ms) => {
      const entry = { fn, at: w.clock + ms };
      w.timers.push(entry);
      return () => {
        w.timers = w.timers.filter((t) => t !== entry);
      };
    },
    enabled: () => true,
    hasSession: () => w.signedIn,
  });

function wait(w: World, ms: number): void {
  w.clock += ms;
  for (const t of w.timers.filter((t) => t.at <= w.clock)) {
    w.timers = w.timers.filter((other) => other !== t);
    t.fn();
  }
}

const names = (w: World): string[] => w.sent.flatMap((b) => b.events.map((e) => e.name));

test("the visit ends after 30 quiet minutes, not 30 minutes", () => {
  const w = world();
  const t = load(w);
  const first = t.visitId();
  for (let i = 0; i < 3; i++) {
    wait(w, VISIT_IDLE_MS - 1000);
    assert.equal(t.visitId(), first);
  }
  wait(w, VISIT_IDLE_MS + 1);
  assert.notEqual(t.visitId(), first);
});

test("sign-in, even with a full redirect, keeps the visit, source and one maker_wanted", () => {
  const w = world();
  w.page = { ...w.page, pathname: "/build" };
  const before = load(w);
  before.makerWanted();
  before.makerWanted();
  before.flush();
  w.page = { ...w.page, pathname: "/build", referrer: "https://accounts.google.com/" };
  w.signedIn = true;
  const after = load(w);
  after.makerWanted();
  after.track("maker_opened");
  after.release();
  after.flush();
  assert.deepEqual(names(w), ["maker_wanted", "maker_opened"]);
  assert.equal(new Set(w.sent.map((b) => b.visit.id)).size, 1);
  assert.ok(w.sent.every((b) => b.visit.source === "instagram"));
});

test("opening a wish and then making one stays one visit with source wish", () => {
  const w = world();
  w.page = { ...w.page, pathname: "/w/asha-1a2b", search: "?to=Priya&via=qr" };
  const t = load(w);
  t.touch();
  w.page = { ...w.page, pathname: "/build", search: "" };
  t.makerWanted();
  t.flush();
  assert.equal(w.sent.length, 1);
  const { visit } = w.sent[0];
  assert.deepEqual(
    [visit.source, visit.via, visit.landing, visit.slug],
    ["wish", "qr", "wish", "asha-1a2b"],
  );
  assert.doesNotMatch(JSON.stringify(w.sent), /Priya/);
});

test("blocked storage still counts and never throws", () => {
  const w = world({ local: blocked, session: blocked });
  const t = load(w);
  const id = t.visitId();
  t.track("maker_opened");
  assert.equal(t.visitId(), id);
  wait(w, 5000);
  assert.deepEqual(names(w), ["maker_opened"]);
  t.optOut();
  assert.equal(t.visitId(), undefined);
});

const HOUR = 3_600_000;

test("held events are never sent on a timer, and there is no visitId meanwhile", () => {
  const w = world({ signedIn: true });
  const t = load(w);
  t.track("maker_opened");
  wait(w, HOUR);
  t.flush();
  assert.equal(w.sent.length, 0);
  assert.equal(t.visitId(), undefined);
  t.release();
  assert.ok(t.visitId());
  wait(w, 5000);
  assert.deepEqual(names(w), ["maker_opened"]);
});

test("an admin's held events are deleted for good", () => {
  const w = world({ signedIn: true });
  const t = load(w);
  t.track("maker_opened");
  t.optOut();
  assert.equal(w.session().getItem("wishlet:waiting"), null);
  assert.equal(load(w).visitId(), undefined);
  wait(w, HOUR);
  assert.equal(w.sent.length, 0);
  assert.equal(w.local().getItem(NO_INSIGHTS_KEY), "1");
});

test("events from before sign-in survive the redirect and a reload, then go once", () => {
  const w = world();
  load(w).makerWanted();
  w.signedIn = true;
  w.timers = [];
  load(w).track("maker_opened");
  w.timers = [];
  const last = load(w);
  assert.equal(w.sent.length, 0);
  last.release();
  last.flush();
  assert.deepEqual(names(w), ["maker_wanted", "maker_opened"]);
  w.signedIn = false;
  load(w).flush();
  assert.equal(names(w).length, 2);
});

test("signing out before /me answers drops what was held, now or on the next load", () => {
  const w = world({ signedIn: true });
  const t = load(w);
  t.track("maker_opened");
  t.signedOut();
  wait(w, HOUR);
  t.flush();
  assert.equal(w.sent.length, 0);

  t.hold();
  t.track("maker_opened");
  w.signedIn = false;
  load(w).flush();
  assert.equal(w.sent.length, 0);
});

test("the waiting queue is bounded and checked when read back", () => {
  const w = world({ signedIn: true });
  const t = load(w);
  for (let i = 0; i < MAX_WAITING + 10; i++) t.track("maker_opened");
  const stored = (): { items: Record<string, unknown>[] } =>
    JSON.parse(w.session().getItem("wishlet:waiting") ?? "{}") as {
      items: Record<string, unknown>[];
    };
  assert.equal(stored().items.length, MAX_WAITING);
  const [first] = stored().items;
  const items = [
    { ...first, event: { name: "Priya" } },
    { visit: { id: "Priya" }, event: null },
  ];
  w.session().setItem("wishlet:waiting", JSON.stringify({ held: true, items }));
  const next = load(w);
  next.release();
  next.flush();
  assert.equal(w.sent.length, 0);
});

test("payloads carry only known fields, never anything typed", () => {
  const w = world();
  const t = load(w);
  const secrets = { message: "I love you", recipientName: "Priya", occasionName: "Farewell" };
  t.track("design_chosen", { ...secrets, occasion: "Farewell", templateId: "custom-canvas" });
  t.track("words_done", { ...secrets, occasion: "birthday", templateId: "birthday-neon" });
  t.track("design_chosen", { templateId: "Priya" });
  t.flush();
  assert.deepEqual(
    w.sent[0].events.map((e) => e.props),
    [
      { occasion: "custom", templateId: "custom-canvas" },
      { occasion: "birthday", templateId: "birthday-neon" },
    ],
  );
  assert.doesNotMatch(JSON.stringify(w.sent), /love|Priya|Farewell/);
  assert.equal(cleanVisit({ ...w.sent[0].visit, email: "a@b.co" })?.hasOwnProperty("email"), false);
  assert.equal(cleanEvent({ ...w.sent[0].events[0], name: "other" }), null);
});

test("known template ids match the catalog", () => {
  assert.deepEqual([...TEMPLATE_IDS].sort(), TEMPLATES.map((x) => x.id).sort());
});

test("a restored draft counts its design once a visit, after the earlier steps", () => {
  const w = world();
  const design = { occasion: "birthday", templateId: "birthday-minimal" };
  const restore = (): void => {
    const t = load(w);
    t.makerWanted();
    t.track("maker_opened");
    t.designRestored(design);
    wait(w, 10_000);
  };
  restore();
  assert.deepEqual(names(w), ["maker_wanted", "maker_opened", "design_chosen"]);
  // A refresh in the same visit does not count it again.
  restore();
  assert.equal(names(w).filter((n) => n === "design_chosen").length, 1);
  wait(w, VISIT_IDLE_MS + 1);
  restore();
  assert.deepEqual(names(w).slice(-3), ["maker_wanted", "maker_opened", "design_chosen"]);
});

test("a design picked by hand stops the restored one, and picks keep counting", () => {
  const w = world();
  const design = { occasion: "birthday", templateId: "birthday-minimal" };
  const t = load(w);
  t.track("design_chosen", design);
  t.designRestored(design);
  t.track("design_chosen", design);
  wait(w, 10_000);
  assert.equal(names(w).filter((n) => n === "design_chosen").length, 2);
});
