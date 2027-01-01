import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dateLimits,
  endOfDay,
  formatEnd,
  keepError,
  isSooner,
  keepFailure,
  keepRefusal,
  keepSentence,
  nextChoice,
  normalizeKeep,
  toKeepFor,
} from "./keep-for";

/** Runs `fn` as a device in `zone` would. */
function inZone(zone: string, fn: () => void): void {
  const before = process.env.TZ;
  process.env.TZ = zone;
  try {
    fn();
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
}

const at = (iso: string): number => Date.parse(iso);

test("the end of a day is local, in India and in the US", () => {
  inZone("Asia/Kolkata", () => {
    assert.equal(endOfDay("2027-01-08")?.toISOString(), "2027-01-08T18:29:59.999Z");
  });
  inZone("America/New_York", () => {
    assert.equal(endOfDay("2027-01-08")?.toISOString(), "2027-01-09T04:59:59.999Z");
    // Clocks change on 14 March and 7 November 2027.
    assert.equal(endOfDay("2027-03-14")?.toISOString(), "2027-03-15T03:59:59.999Z");
    assert.equal(endOfDay("2027-11-07")?.toISOString(), "2027-11-08T04:59:59.999Z");
  });
  assert.equal(endOfDay("2027-02-30"), null);
  assert.equal(endOfDay("soon"), null);
});

test("tomorrow and 90 days ahead are local dates, across months and clock changes", () => {
  inZone("America/New_York", () => {
    // 11:30 PM on 31 January, already 1 February in UTC.
    assert.deepEqual(dateLimits(at("2027-02-01T04:30:00Z")), {
      min: "2027-02-01",
      max: "2027-05-01",
    });
    assert.equal(dateLimits(at("2027-03-13T17:00:00Z")).min, "2027-03-14");
  });
  inZone("Asia/Kolkata", () => {
    assert.equal(dateLimits(at("2027-01-31T19:00:00Z")).min, "2027-02-02");
  });
});

test("a passed or too distant date becomes 7 days; no choice stays none", () => {
  const now = at("2027-01-10T12:00:00Z");
  const seven = { choice: "7", date: "" };
  assert.deepEqual(normalizeKeep({ choice: "date", date: "2027-01-09" }, now), seven);
  assert.deepEqual(normalizeKeep({ choice: "date", date: "2027-09-01" }, now), seven);
  assert.deepEqual(normalizeKeep({ choice: "30", date: "2027-01-01" }, now), {
    choice: "30",
    date: "",
  });
  assert.equal(normalizeKeep(undefined, now), undefined);
  assert.equal(normalizeKeep({ choice: "99" }, now), undefined);
});

test("what is sent: days, or the end of the picked day within the limit", () => {
  inZone("Asia/Kolkata", () => {
    const now = at("2027-01-01T06:00:00Z");
    assert.deepEqual(toKeepFor({ choice: "7", date: "" }, now), { days: 7 });
    assert.deepEqual(toKeepFor({ choice: "date", date: "2027-01-08" }, now), {
      until: "2027-01-08T18:29:59.999Z",
    });
    assert.equal(toKeepFor({ choice: "date", date: "" }, now), null);
    assert.equal(toKeepFor({ choice: "date", date: "2027-01-01" }, now), null);
    assert.match(keepError({ choice: "date", date: "" }, now), /Pick/);
  });
  inZone("America/New_York", () => {
    // Just after midnight, with a clock change before day 90.
    const now = at("2027-09-01T04:00:01Z");
    const sent = toKeepFor({ choice: "date", date: dateLimits(now).max }, now);
    assert.ok(sent && "until" in sent && at(sent.until) <= now + 91 * 86_400_000);
  });
});

test("the wording names the local end, and only the media that was added", () => {
  inZone("Asia/Kolkata", () => {
    const end = new Date("2027-01-08T09:50:00Z");
    assert.equal(formatEnd(end, "long"), "Friday 8 January, 3:20 PM");
    assert.equal(formatEnd(end, "short"), "Fri 8 Jan, 3:20 PM");
    const now = at("2027-01-01T09:50:00Z");
    const seven = { choice: "7" as const, date: "" };
    const start = "Opens until Friday 8 January, 3:20 PM. Then it is deleted";
    assert.equal(keepSentence(seven, now), `${start}.`);
    assert.equal(keepSentence(seven, now, { voice: true }), `${start}, with its voice message.`);
    assert.equal(
      keepSentence(seven, now, { photo: true, voice: true }),
      `${start}, with its photo and voice message.`,
    );
  });
});

test("arrow keys move round the chips", () => {
  assert.equal(nextChoice("7", "ArrowRight"), "30");
  assert.equal(nextChoice("1", "ArrowLeft"), "date");
  assert.equal(nextChoice("date", "ArrowDown"), "1");
  assert.equal(nextChoice("7", "Enter"), null);
});

test("a failed change says why", () => {
  assert.match(keepFailure(new Error("EXPIRED")), /already expired/);
  assert.match(keepFailure(new TypeError("Failed to fetch")), /connection/);
});

test("a refused date is explained in plain words, on create and on change", () => {
  const server = "keepFor.until must be at least 1 hour and at most 90 days ahead.";
  const plain = keepRefusal(server);
  assert.match(plain ?? "", /Pick an earlier day/);
  assert.equal(keepFailure(new Error(server)), plain);
  assert.equal(keepFailure(new Error(plain ?? "")), plain);
  assert.equal(keepRefusal("This occasion is not available."), null);
});

test("a choice that ends before the current end is noticed", () => {
  const now = at("2027-01-01T00:00:00Z");
  const current = "2027-01-31T00:00:00Z";
  assert.equal(isSooner({ choice: "7", date: "" }, current, now), true);
  assert.equal(isSooner({ choice: "30", date: "" }, current, now), false);
  assert.equal(isSooner({ choice: "date", date: "" }, current, now), false);
});
