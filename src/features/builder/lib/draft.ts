import { toSafeTheme } from "@/features/templates/custom/theme";
import { normalizeKeep } from "@/features/keep/lib/keep-for";
import type { BuilderState, BuilderStep, BuilderTheme, VoiceClip } from "../types";
import { isBaseLook } from "./custom-wish";

const VERSION = 1;
export const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const CLOCK_SLACK_MS = 24 * 60 * 60 * 1000;

export interface Draft {
  savedAt: number;
  /** Account that typed it; null when nobody was signed in. */
  owner: string | null;
  step: BuilderStep;
  /** The `?occasion=` of the address it was typed under, or empty. */
  link: string;
  state: BuilderState;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown, max = 2000): string =>
  typeof value === "string" ? value.slice(0, max) : "";

/** Uploaded files only: `blob:` and `data:` addresses stay out of the draft. */
const isUploaded = (value: unknown): value is string =>
  typeof value === "string" && /^https?:\/\//.test(value);

function readVoice(value: unknown): VoiceClip | undefined {
  if (!isRecord(value)) return undefined;
  const { url, publicId, duration } = value;
  if (!isUploaded(url) || typeof publicId !== "string" || typeof duration !== "number") {
    return undefined;
  }
  return { url, publicId, duration };
}

/** Text is kept as typed, even when empty. */
function readTheme(value: unknown): BuilderTheme | undefined {
  if (!isRecord(value)) return undefined;
  const safe = toSafeTheme(value);
  const closingText = text(value.closingText, 100);
  return {
    ...safe,
    occasionName: text(value.occasionName, 100),
    title: text(value.title, 100),
    // "Write my own" is kept while it is still empty, and so are its words under another choice.
    ...(value.closing === "own" && { closing: "own" as const }),
    ...(closingText && { closingText }),
    ...(isBaseLook(value.baseLook) && { baseLook: value.baseLook }),
  };
}

/** Keeps only known fields of the right type. */
function readState(value: unknown): BuilderState | null {
  if (!isRecord(value)) return null;
  const strings = ["occasion", "templateId", "recipientName", "senderName", "message"] as const;
  if (strings.some((key) => typeof value[key] !== "string") || !Array.isArray(value.photos)) {
    return null;
  }
  const photos = value.photos.filter(isUploaded).slice(0, 1);
  const voice = readVoice(value.voice);
  const theme = readTheme(value.theme);
  const keep = isRecord(value.keep) ? (value.keep as unknown as BuilderState["keep"]) : undefined;
  return {
    occasion: text(value.occasion, 60),
    templateId: text(value.templateId, 60),
    recipientName: text(value.recipientName),
    senderName: text(value.senderName),
    message: text(value.message),
    photos,
    reactionsEnabled: value.reactionsEnabled !== false,
    ...(value.audience === "one" || value.audience === "group" ? { audience: value.audience } : {}),
    ...(photos.length && typeof value.photoPublicId === "string"
      ? { photoPublicId: value.photoPublicId }
      : {}),
    ...(voice ? { voice } : {}),
    ...(theme ? { theme } : {}),
    ...(keep ? { keep } : {}),
  };
}

export function serializeDraft(draft: Draft): string {
  const state = readState(draft.state);
  return JSON.stringify({ v: VERSION, ...draft, state });
}

/** Null for anything corrupt, old-shaped, too old, or typed by another account. */
export function parseDraft(raw: string | null, now: number, owner: string | null): Draft | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || value.v !== VERSION) return null;
  const { savedAt, step } = value;
  if (typeof savedAt !== "number" || (step !== 1 && step !== 2 && step !== 3)) return null;
  if (now - savedAt > DRAFT_MAX_AGE_MS || savedAt - now > CLOCK_SLACK_MS) return null;
  const draftOwner = typeof value.owner === "string" ? value.owner : null;
  if (draftOwner !== null && draftOwner !== owner) return null;
  const read = readState(value.state);
  // A choice that no longer works becomes the default.
  const state = read && { ...read, keep: normalizeKeep(read.keep, now) };
  if (state && !state.keep) delete state.keep;
  return state ? { savedAt, owner: draftOwner, step, link: text(value.link, 60), state } : null;
}

/** Nothing worth keeping yet. */
export function isBlank(state: BuilderState): boolean {
  return (
    !state.occasion &&
    !state.recipientName &&
    !state.senderName &&
    !state.message &&
    state.photos.length === 0 &&
    !state.voice
  );
}
