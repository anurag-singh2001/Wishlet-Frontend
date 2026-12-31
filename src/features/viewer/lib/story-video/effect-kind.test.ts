import assert from "node:assert/strict";
import { test } from "node:test";
import { particleChoice } from "./effect-kind";
import { createParticles } from "./particles";

test("a custom wish's effect wins over the occasion", () => {
  for (const effect of ["confetti", "petals", "hearts", "sparkles", "snow", "none"]) {
    assert.deepEqual(particleChoice(effect, "custom"), { kind: effect, custom: true });
  }
});

test("without a known effect the occasion decides, as before", () => {
  assert.deepEqual(particleChoice(null, "christmas"), { kind: "snow", custom: false });
  assert.deepEqual(particleChoice("toString", "sorry"), { kind: "motes", custom: false });
});

test("no effect draws nothing, and custom colours leave existing ones alone", () => {
  assert.equal(createParticles("none").length, 0);
  assert.equal(createParticles("hearts", true).length, 34);
  assert.ok(createParticles("snow").every((p) => ["#ffffff", "#e6f1f3"].includes(p.color)));
});
