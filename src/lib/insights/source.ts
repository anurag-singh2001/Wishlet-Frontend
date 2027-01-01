import { cleanLabel, cleanVia, type Landing } from "./contract";

export interface PageInfo {
  pathname: string;
  search: string;
  origin: string;
  referrer: string;
  userAgent: string;
  isApp: boolean;
}

export interface Source {
  source: string;
  medium: string;
  campaign: string;
  via: string;
}

const OWN_HOSTS = ["wishlet.co.in", "www.wishlet.co.in", "wishlet-frontend.vercel.app"];

/** Referrer host (or Android package name) to source. */
const REFERRERS: [RegExp, string][] = [
  [/(^|\.)google\.(com?\.)?[a-z]{2,3}$|^com\.google\.android\.googlequicksearchbox$/, "google"],
  [/(^|\.)instagram\.com$|^com\.instagram\.android$/, "instagram"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$|^com\.linkedin\.android$/, "linkedin"],
  [/(^|\.)(facebook|fb)\.com$|^com\.facebook\.katana$/, "facebook"],
  [/(^|\.)whatsapp\.com$|^wa\.me$|^com\.whatsapp$/, "whatsapp"],
  [/(^|\.)(x|twitter)\.com$|^t\.co$|^com\.twitter\.android$/, "x"],
];

const IN_APP: [RegExp, string][] = [
  [/Instagram/, "instagram"],
  [/LinkedInApp/, "linkedin"],
  [/FBAN|FBAV|FB_IAB/, "facebook"],
  [/WhatsApp/, "whatsapp"],
  [/Twitter/, "x"],
];

export function landingFor(pathname: string): Landing {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/w/")) return "wish";
  if (pathname === "/build") return "build";
  if (pathname === "/app") return "app";
  return "other";
}

export function slugFor(pathname: string): string | null {
  const raw = /^\/w\/([^/]+)/.exec(pathname)?.[1];
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

/** Host of another site that sent the visitor, or "". Our own pages and sign-in do not count. */
function referrerHost(referrer: string, origin: string): string {
  try {
    const url = new URL(referrer);
    const host = url.hostname.toLowerCase();
    const own = url.origin === origin || OWN_HOSTS.includes(host);
    return own || host === "accounts.google.com" ? "" : host;
  } catch {
    return "";
  }
}

/** First match wins: utm, wish link, Android app, social referrer, other site, direct. */
export function sourceFor(page: PageInfo): Source {
  const query = new URLSearchParams(page.search);
  const wish = landingFor(page.pathname) === "wish";
  const via = wish ? cleanVia(query.get("via")) : "";
  const made = (source: string, medium = "", campaign = ""): Source => ({
    source,
    medium,
    campaign,
    via,
  });

  const utm = cleanLabel(query.get("utm_source"));
  if (utm) {
    return made(utm, cleanLabel(query.get("utm_medium")), cleanLabel(query.get("utm_campaign")));
  }
  if (wish) return made("wish");
  if (page.isApp) return made("app");
  const host = referrerHost(page.referrer, page.origin);
  const known =
    REFERRERS.find(([pattern]) => pattern.test(host))?.[1] ??
    IN_APP.find(([pattern]) => pattern.test(page.userAgent))?.[1];
  return made(known ?? (cleanLabel(host.replace(/^www\./, "")) || "direct"));
}
