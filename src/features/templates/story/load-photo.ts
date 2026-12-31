const TIMEOUT_MS = 8000;
/** Uploads are shrunk to well under this in the browser. */
const MAX_BYTES = 10 * 1024 * 1024;

/** The type by the first bytes, never by name: only the three photo types uploads allow. */
export function photoType(bytes: Uint8Array): string | null {
  const ascii = (from: number, to: number): string =>
    String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

/** Uploads live on Cloudinary, or in the wish itself (`data:`). Local ones are for the mock API. */
export function isPhotoUrl(value: string, dev = process.env.NODE_ENV !== "production"): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  if (protocol === "data:") return true;
  if (protocol === "https:" && hostname === "res.cloudinary.com") return true;
  return dev && hostname === "localhost";
}

async function fetchPhoto(url: string): Promise<{ type: string; bytes: Uint8Array } | null> {
  const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok || Number(res.headers.get("content-length")) > MAX_BYTES) return null;
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length > MAX_BYTES) return null;
  const type = photoType(bytes);
  return type ? { type, bytes } : null;
}

/**
 * The photo as a data URL, or undefined when it is not a real photo. A wish can name any address,
 * and the image renderer must never fetch or draw one that we did not check (such as an SVG).
 */
export async function loadStoryPhoto(url: string | undefined): Promise<string | undefined> {
  if (!url || !isPhotoUrl(url)) return undefined;
  try {
    let photo = await fetchPhoto(url);
    // The renderer cannot read WebP and would fail the whole image; Cloudinary converts it.
    if (photo?.type === "image/webp" && url.includes("/image/upload/")) {
      photo = await fetchPhoto(url.replace("/image/upload/", "/image/upload/f_png/"));
    }
    if (!photo || photo.type === "image/webp") return undefined;
    return `data:${photo.type};base64,${Buffer.from(photo.bytes).toString("base64")}`;
  } catch (error) {
    console.error("Failed to load the story photo:", error);
    return undefined;
  }
}
