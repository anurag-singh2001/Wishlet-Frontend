import assert from "node:assert/strict";
import { test } from "node:test";
import { CARD_PARTS, readCardPart } from "../custom/parts";
import { createFrameThrottle } from "./frame-throttle";
import { PREVIEW_END, PREVIEW_PART, readPreviewMessage } from "./preview-messages";

const SITE = "https://site.test";
const frame = {} as Window;

const message = (data: unknown, origin = SITE, source: unknown = frame): MessageEvent<unknown> =>
  ({ data, origin, source }) as MessageEvent<unknown>;

test("messages count only from this site and the expected window", () => {
  const before = globalThis.window;
  globalThis.window = { location: { origin: SITE } } as Window & typeof globalThis;
  try {
    const part = { type: PREVIEW_PART, part: "heading" };
    assert.deepEqual(readPreviewMessage(message(part), frame), part);
    assert.ok(readPreviewMessage(message({ type: PREVIEW_END }), frame));
    assert.equal(readPreviewMessage(message(part, "https://other.test"), frame), null);
    assert.equal(readPreviewMessage(message(part, SITE, {}), frame), null);
    assert.equal(readPreviewMessage(message(part), null), null);
    assert.equal(readPreviewMessage(message({ type: "else" }), frame), null);
    assert.equal(readPreviewMessage(message("text"), frame), null);
  } finally {
    globalThis.window = before;
  }
});

test("only the listed card parts are accepted", () => {
  CARD_PARTS.forEach((part) => assert.equal(readCardPart(part), part));
  for (const bad of ["Heading", "__proto__", 1, null, undefined, {}]) {
    assert.equal(readCardPart(bad), null);
  }
});

test("calls within a frame share one send, which has the last value", () => {
  const waiting: (() => void)[] = [];
  const sent: number[] = [];
  let value = 0;
  const throttle = createFrameThrottle(() => sent.push(value), {
    request: (run) => waiting.push(run),
    cancel: () => undefined,
  });
  for (value = 1; value < 5; value++) throttle.schedule();
  value = 9;
  assert.equal(waiting.length, 1);
  waiting.shift()?.();
  assert.deepEqual(sent, [9]);
  throttle.schedule();
  assert.equal(waiting.length, 1);
});
