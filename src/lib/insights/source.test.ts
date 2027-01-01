import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanLabel, cleanVia, cleanVisit } from "./contract";
import { sourceFor, type PageInfo } from "./source";

const page = (over: Partial<PageInfo> = {}): PageInfo => ({
  pathname: "/",
  search: "",
  origin: "https://wishlet.co.in",
  referrer: "",
  userAgent: "Mozilla/5.0 (Linux; Android 14)",
  isApp: false,
  ...over,
});
const source = (over: Partial<PageInfo>): string => sourceFor(page(over)).source;

test("each source rule wins in order", () => {
  const everything = {
    pathname: "/w/abc-123",
    search: "?via=qr&utm_source=Instagram&utm_medium=Bio&utm_campaign=NewYear-Reel",
    referrer: "https://www.google.com/",
    isApp: true,
  };
  assert.deepEqual(sourceFor(page(everything)), {
    source: "instagram",
    medium: "bio",
    campaign: "newyear-reel",
    via: "qr",
  });
  assert.deepEqual(sourceFor(page({ ...everything, search: "?via=whatsapp&to=Priya" })), {
    source: "wish",
    medium: "",
    campaign: "",
    via: "whatsapp",
  });
  assert.equal(source({ isApp: true, referrer: "https://google.com/" }), "app");
  assert.equal(source({ referrer: "https://www.google.co.in/search" }), "google");
  assert.equal(source({ referrer: "https://lnkd.in/x" }), "linkedin");
  assert.equal(source({ referrer: "android-app://com.whatsapp/" }), "whatsapp");
  assert.equal(source({ referrer: "https://t.co/abc" }), "x");
  assert.equal(source({ userAgent: "Mobile Instagram 300.0" }), "instagram");
  assert.equal(source({ userAgent: "Mobile [FBAN/FBIOS]" }), "facebook");
  assert.equal(source({ referrer: "https://www.example.org/post?x=1" }), "example.org");
  assert.equal(source({}), "direct");
  assert.equal(source({ referrer: "https://accounts.google.com/" }), "direct");
  assert.equal(source({ referrer: "https://wishlet-frontend.vercel.app/" }), "direct");
});

test("via and utm values refuse emails and names instead of tidying them", () => {
  for (const bad of ["priya@example.com", "Priya Sharma", " whatsapp", "x".repeat(61), null]) {
    assert.equal(cleanLabel(bad), "");
  }
  assert.equal(cleanLabel("QR"), "qr");
  const made = sourceFor(
    page({ search: "?utm_source=priya%40example.com&utm_campaign=Priya+Sharma" }),
  );
  assert.deepEqual(made, { source: "direct", medium: "", campaign: "", via: "" });
});

test("via is one of the four share methods, in the browser and in the route", () => {
  for (const via of ["whatsapp", "copy", "story", "qr"]) assert.equal(cleanVia(via), via);
  for (const bad of ["native", "john.smith", "email", ""]) assert.equal(cleanVia(bad), "");
  assert.equal(sourceFor(page({ pathname: "/w/a", search: "?via=john.smith" })).via, "");
  const id = "6b1f3558-2bf5-4ce2-899a-309b674221a1";
  assert.equal(cleanVisit({ id, visitorId: id, via: "john.smith" })?.via, "");
});
