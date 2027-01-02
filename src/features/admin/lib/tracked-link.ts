import { cleanLabel } from "@/lib/insights/contract";

/** What the server will count for a typed name; "" when nothing usable is left. */
export function linkLabel(typed: string): string {
  const label = typed
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9._-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return /[a-z0-9]/.test(label) ? cleanLabel(label) : "";
}

/** Path of a tracked link to the home page, or null when either name is unusable. */
export function trackedPath(name: string, place: string): string | null {
  const campaign = linkLabel(name);
  const source = linkLabel(place);
  return campaign && source ? `/?utm_source=${source}&utm_campaign=${campaign}` : null;
}
