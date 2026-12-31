import assert from "node:assert/strict";
import { test } from "node:test";
import { isPhotoUrl, loadStoryPhoto, photoType } from "./load-photo";

const bytes = (text: string): Uint8Array => Uint8Array.from(Buffer.from(text, "latin1"));

test("photos are recognised by their contents", () => {
  assert.equal(photoType(bytes("\xff\xd8\xff\xe0")), "image/jpeg");
  assert.equal(photoType(bytes("\x89PNG\r\n")), "image/png");
  assert.equal(photoType(bytes("RIFF\0\0\0\0WEBPVP8 ")), "image/webp");
  assert.equal(photoType(bytes("<svg xmlns='http://www.w3.org/2000/svg'/>")), null);
  assert.equal(photoType(new Uint8Array()), null);
});

test("only uploaded photos are fetched", () => {
  assert.ok(isPhotoUrl("https://res.cloudinary.com/demo/image/upload/a.jpg", false));
  for (const url of [
    "http://res.cloudinary.com/a.jpg",
    "https://res.cloudinary.com.example.com/a.jpg",
    "https://user@example.com/res.cloudinary.com",
    "http://localhost:3000/a.jpg",
    "http://169.254.169.254/",
    "nonsense",
  ]) {
    assert.ok(!isPhotoUrl(url, false), url);
  }
});

test("a file that is not a photo is left out", async () => {
  assert.equal(await loadStoryPhoto("data:image/png;base64,PHN2Zy8+"), undefined);
  const jpeg = "data:image/jpeg;base64,/9j/4A==";
  assert.equal(await loadStoryPhoto(jpeg), jpeg);
  const huge = Buffer.alloc(10 * 1024 * 1024 + 1, 0xff);
  huge[1] = 0xd8;
  assert.equal(
    await loadStoryPhoto(`data:image/jpeg;base64,${huge.toString("base64")}`),
    undefined,
  );
  assert.equal(await loadStoryPhoto(undefined), undefined);
});
