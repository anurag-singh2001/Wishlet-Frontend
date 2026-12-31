import assert from "node:assert/strict";
import { test } from "node:test";
import { createPlayQueue } from "./play-queue";
import { PREVIEW_PLAY, readPreviewMessage } from "./preview-messages";

test("a request waits for the frame, and only the last one is sent", () => {
  const sent: number[] = [];
  const queue = createPlayQueue();
  const request = (id: number): void => queue.request(() => sent.push(id));
  request(1);
  request(2);
  assert.deepEqual(sent, []);
  queue.ready();
  queue.ready();
  assert.deepEqual(sent, [2]);
  request(3);
  assert.deepEqual(sent, [2, 3]);
});

test("a reload does not replay, and requests wait for the new page", () => {
  const sent: number[] = [];
  const queue = createPlayQueue();
  const request = (id: number): void => queue.request(() => sent.push(id));
  queue.ready();
  request(1);
  queue.reset();
  queue.ready();
  queue.reset();
  request(2);
  assert.deepEqual(sent, [1]);
  queue.ready();
  assert.deepEqual(sent, [1, 2]);
});

test("play messages are accepted only from the expected window of this site", () => {
  const source = {} as Window;
  Object.assign(globalThis, { window: { location: { origin: "https://wishlet.test" } } });
  const event = (origin: string, from: Window): MessageEvent<unknown> =>
    ({ origin, source: from, data: { type: PREVIEW_PLAY, play: 1 } }) as MessageEvent<unknown>;
  assert.equal(readPreviewMessage(event("https://wishlet.test", source), source)?.play, 1);
  assert.equal(readPreviewMessage(event("https://other.test", source), source), null);
  assert.equal(readPreviewMessage(event("https://wishlet.test", {} as Window), source), null);
  Reflect.deleteProperty(globalThis, "window");
});
