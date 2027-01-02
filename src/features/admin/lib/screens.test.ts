import assert from "node:assert/strict";
import { test } from "node:test";
import type { Branding } from "@/features/site-config/types";
import type { FestivalResult } from "../report-types";
import type { CatalogOccasion } from "../types";
import { isCounted, periodPhrase } from "./chart";
import { timeLeft } from "./dates";
import { brandingChanged, catalogChanged } from "./dirty";
import { resultView } from "./festival-results";
import { countChange, shareText } from "./numbers";
import { comparedWith } from "./range";
import { pageCount, parseFilter, parsePage, wishesPath } from "./wish-query";

test("too few now or before gives no percentage; nothing gives None yet", () => {
  assert.equal(countChange(5, 100)?.text, "100 before. Too few to compare");
  assert.equal(countChange(100, 5)?.direction, "none");
  assert.equal(countChange(20, 20)?.direction, "same");
  assert.equal(shareText(0, 0), "None yet");
});

test("no end date, and a one day range", () => {
  assert.equal(timeLeft(null, 0), "No end date");
  assert.equal(comparedWith(1), "compared with the day before");
  assert.equal(comparedWith(7), "compared with the 7 days before");
});

test("days before counting are not counted", () => {
  const dates = ["2027-01-01", "2027-01-02", "2027-01-03"];
  assert.equal(isCounted("2027-01-01", "2027-01-02"), false);
  assert.equal(isCounted("2027-01-02", "2027-01-02"), true);
  assert.equal(periodPhrase(dates, "2026-12-01"), "in 3 days");
  assert.equal(periodPhrase(dates, "2027-01-03"), "in 1 day counted, since 3 January");
});

const occasion: CatalogOccasion = {
  id: "newyear",
  label: "New Year",
  tint: "#000000",
  kind: "festival",
  enabled: true,
  order: 0,
  festiveLook: false,
  startsAt: "2026-12-27T08:15:00.000Z",
  endsAt: null,
  status: "live",
  badge: null,
};

test("undoing an edit makes the catalog clean again", () => {
  const change = (c: Partial<CatalogOccasion>): boolean =>
    catalogChanged([{ ...occasion, ...c }], [occasion]);
  assert.equal(change({}), false);
  assert.equal(change({ enabled: false }), true);
  assert.equal(change({ startsAt: "2026-12-28T00:00:00.000Z" }), true);
  // The same date picked again, though the time of day differs.
  assert.equal(change({ startsAt: "2026-12-27T00:00:00.000Z" }), false);
});

test("branding compares by value", () => {
  const saved: Branding = {
    appName: "Wishlet",
    logoUrl: null,
    logoPublicId: null,
    faviconUrl: null,
    colors: { primary: "#4F46E5", accent: "#FFC94A", bg: "#FBFAFF" },
    banner: { enabled: false, text: "", link: null },
    feedbackUrl: null,
  };
  const lower = { ...saved, colors: { ...saved.colors, primary: "#4f46e5" } };
  assert.equal(brandingChanged(lower, saved), false);
  assert.equal(brandingChanged({ ...saved, appName: "Other" }, saved), true);
});

test("festival results: no dates, loading, failed and nothing yet", () => {
  const result: FestivalResult = {
    id: "diwali",
    label: "Diwali",
    startsAt: null,
    endsAt: null,
    status: "off",
    counted: "part",
    wishes: 0,
    chosen: 0,
    finished: 0,
    finishedShare: null,
    opened: 0,
    reacted: 0,
    reactedShare: null,
    busiest: null,
  };
  const none = { startsAt: null, endsAt: null };
  const dated = { ...result, startsAt: "2026-11-01T00:00:00.000Z" };
  const message = (r: FestivalResult | undefined, load: "loading" | "failed"): string | null =>
    resultView(r, dated, load).message;
  assert.equal(resultView(result, none, "ready").message, "No dates yet, so there are no results.");
  assert.equal(message(undefined, "loading"), "Loading results...");
  assert.equal(message(undefined, "failed"), "Results couldn't load.");
  const view = resultView(dated, dated, "ready");
  assert.equal(view.message === null && view.text.finished, "None yet");
});

test("the wish address keeps filter and page but never the search", () => {
  assert.equal(parseFilter("nope"), "all");
  assert.equal(parsePage("0"), 1);
  assert.equal(parsePage("2.5"), 1);
  assert.equal(pageCount(0), 1);
  assert.equal(pageCount(21), 2);
  assert.equal(
    wishesPath("/admin/wishes", "range=7&q=a%40b.com", "blocked", 2),
    "/admin/wishes?range=7&filter=blocked&page=2",
  );
  assert.equal(wishesPath("/admin/wishes", "filter=today&page=3", "all", 1), "/admin/wishes");
});
