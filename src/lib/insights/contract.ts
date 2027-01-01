/** The counting contract with the backend. Shared by the browser, `/api/e` and the mock API. */
export const EVENT_NAMES = [
  "maker_wanted",
  "maker_opened",
  "design_chosen",
  "words_started",
  "details_back",
  "words_done",
  "wish_shared",
  "problem",
] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export const SHARE_METHODS = ["native", "whatsapp", "copy", "story", "qr"] as const;
export type ShareMethod = (typeof SHARE_METHODS)[number];
export const VIA_CHOICES = ["whatsapp", "copy", "story", "qr"] as const;
export type Via = (typeof VIA_CHOICES)[number];
export const PROBLEM_KINDS = [
  "photo_upload",
  "mic_blocked",
  "create_failed",
  "opened_expired",
] as const;
export type ProblemKind = (typeof PROBLEM_KINDS)[number];
export const KEEP_CHOICES = ["1", "7", "30", "date"] as const;
export const LOOK_NAMES = (
  "mood palette hue strength dark heading font titleSize align closing pattern photoShape " +
  "sticker stickerSize stickerPlace effect amount opening"
).split(" ");
export const OCCASION_IDS =
  "diwali christmas newyear birthday anniversary thank-you congratulations sorry custom".split(" ");
export const TEMPLATE_IDS = (
  "birthday-minimal anniversary-elegant thank-you-simple congratulations-celebration " +
  "sorry-sincere birthday-neon anniversary-cinematic thank-you-botanical congratulations-gold " +
  "sorry-rain-to-sun diwali-diyas christmas-snowglobe newyear-midnight custom-canvas"
).split(" ");
export const LANDINGS = ["home", "wish", "build", "app", "other"] as const;
export type Landing = (typeof LANDINGS)[number];
export const MAX_EVENTS = 20;

export type Props = Record<string, string | boolean | string[]>;

export interface InsightEvent {
  id: string;
  name: EventName;
  at: string;
  props: Props;
}

/** What the browser knows about a visit. The site adds country, region and device. */
export interface Visit {
  id: string;
  visitorId: string;
  source: string;
  medium: string;
  campaign: string;
  via: string;
  landing: Landing;
  isApp: boolean;
  slug: string | null;
}

export interface Batch {
  visit: Visit;
  events: InsightEvent[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LABEL = /^[a-z0-9._-]{1,60}$/;
const SLUG = /^[^\s/?#@]{1,200}$/;

/** A short label, or "" for anything else: emails and typed names are refused, never trimmed. */
export function cleanLabel(value: unknown): string {
  const lower = typeof value === "string" ? value.toLowerCase() : "";
  return LABEL.test(lower) ? lower : "";
}

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

/** How a wish link was shared, or "" for anything else. */
export function cleanVia(value: unknown): string {
  const label = cleanLabel(value);
  return oneOf(VIA_CHOICES, label) ? label : "";
}

/** Known props only; null when one of them is wrong, as the backend would refuse the batch. */
function cleanProps(name: EventName, raw: unknown): Props | null {
  const input = record(raw);
  const out: Props = {};
  const take = (key: string, ok: (value: unknown) => boolean, required = false): boolean => {
    const value = input[key];
    if (value === undefined) return !required;
    if (!ok(value)) return false;
    out[key] = value as string;
    return true;
  };
  if (name === "wish_shared") {
    return take("method", (v) => oneOf(SHARE_METHODS, v), true) ? out : null;
  }
  if (name === "problem") return take("kind", (v) => oneOf(PROBLEM_KINDS, v), true) ? out : null;
  if (name === "maker_wanted" || name === "maker_opened") return out;

  const custom = input.templateId === "custom-canvas";
  if (custom) out.occasion = "custom";
  const valid =
    (custom || take("occasion", (v) => oneOf(OCCASION_IDS, v))) &&
    take("templateId", (v) => oneOf(TEMPLATE_IDS, v)) &&
    (name !== "words_done" ||
      (take("suggested", (v) => typeof v === "boolean") &&
        take("keep", (v) => oneOf(KEEP_CHOICES, v)) &&
        take("changed", (v) => Array.isArray(v) && v.every((c) => oneOf(LOOK_NAMES, c)))));
  return valid ? out : null;
}

export function cleanEvent(raw: unknown): InsightEvent | null {
  const { id, name, at, props } = record(raw);
  if (typeof id !== "string" || !UUID.test(id) || !oneOf(EVENT_NAMES, name)) return null;
  const time = typeof at === "string" ? Date.parse(at) : NaN;
  const clean = cleanProps(name, props);
  if (Number.isNaN(time) || !clean) return null;
  return { id, name, at: new Date(time).toISOString(), props: clean };
}

/** Rebuilt from known fields only; null without valid ids. */
export function cleanVisit(raw: unknown): Visit | null {
  const v = record(raw);
  const { id, visitorId, slug } = v;
  if (typeof id !== "string" || !UUID.test(id)) return null;
  if (typeof visitorId !== "string" || !UUID.test(visitorId)) return null;
  const landing = oneOf(LANDINGS, v.landing) ? v.landing : "other";
  return {
    id,
    visitorId,
    source: cleanLabel(v.source),
    medium: cleanLabel(v.medium),
    campaign: cleanLabel(v.campaign),
    via: cleanVia(v.via),
    landing,
    isApp: v.isApp === true,
    slug: landing === "wish" && typeof slug === "string" && SLUG.test(slug) ? slug : null,
  };
}
