import assert from "node:assert/strict";
import { test } from "node:test";
import { pageFields } from "./analytics";

const ORIGIN = "https://example.com";

test("a normal page is reported as it is", () => {
  assert.deepEqual(pageFields("/build", "?occasion=custom", ORIGIN, ""), {
    page_path: "/build?occasion=custom",
    page_location: `${ORIGIN}/build?occasion=custom`,
  });
});

test("a wish never reports its link, title or names, and neither does the page after it", () => {
  const secret = /rahul|priya/i;
  const wish = pageFields("/w/rahulsparty-1a2b3c4d", "?to=Priya", ORIGIN, "");
  assert.equal(wish.page_path, "/w/[wish]");
  assert.equal(wish.page_title, "Wish");
  assert.doesNotMatch(JSON.stringify(wish), secret);

  const next = pageFields("/", "", ORIGIN, `${ORIGIN}/w/rahulsparty-1a2b3c4d?to=Priya`);
  assert.equal(next.page_location, `${ORIGIN}/`);
  assert.equal(next.page_title, "Wishlet");
  assert.equal(next.page_referrer, `${ORIGIN}/w/[wish]`);
  assert.doesNotMatch(JSON.stringify(next), secret);
});

test("a shared link's ?via= and ?to= never reach analytics", () => {
  const wish = pageFields("/w/abc-1a2b3c4d", "?via=whatsapp&to=Priya", ORIGIN, "");
  assert.doesNotMatch(JSON.stringify(wish), /via|Priya|abc-1a2b/);
});
