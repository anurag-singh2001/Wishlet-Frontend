import assert from "node:assert/strict";
import { test } from "node:test";
import { timeLeft } from "@/lib/expiry";

const NOW = Date.parse("2026-01-01T00:00:00.000Z");
const at = (ms: number): string => new Date(NOW + ms).toISOString();

test("timeLeft labels the time remaining", () => {
  assert.deepEqual(timeLeft(at(90 * 60_000), NOW), { expired: false, label: "1h 30m left" });
  assert.deepEqual(timeLeft(at(1_000), NOW), { expired: false, label: "1m left" });
  assert.deepEqual(timeLeft(at(-1), NOW), { expired: true, label: "Expired" });
  assert.deepEqual(timeLeft(null, NOW), { expired: false, label: "" });
});
