import type { Via } from "./insights/contract";

const PUBLIC_ORIGIN = "https://wishlet.co.in";

// Other addresses of the live site. The Android app runs on the Vercel one.
const ALIASES = new Set(["wishlet-frontend.vercel.app", "www.wishlet.co.in"]);

/**
 * Absolute link to share for a path or URL of this site. Every live address becomes
 * wishlet.co.in; localhost and preview deployments keep their own.
 */
export function publicUrl(pathOrUrl: string): string {
  const url = new URL(pathOrUrl, window.location.origin);
  if (!ALIASES.has(url.hostname)) return url.href;
  return `${PUBLIC_ORIGIN}${url.pathname}${url.search}${url.hash}`;
}

/** Marks how a wish link was shared. Add it before `?to=`, which stays as it was. */
export function viaLink(url: string, via: Via): string {
  return `${url}${url.includes("?") ? "&" : "?"}via=${via}`;
}
