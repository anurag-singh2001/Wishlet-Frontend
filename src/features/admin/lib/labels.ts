import type { CatalogOccasion } from "../types";
import type { ProblemName, StepName } from "../report-types";

const SOURCES: Record<string, string> = {
  wish: "A wish they received",
  direct: "Typed the address or unknown",
  google: "Google search",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  x: "X (Twitter)",
  app: "Android app",
};

export function sourceLabel(source: string): string {
  return SOURCES[source] ?? (source || "Unknown");
}

const TITLE_NOUNS: Record<string, string> = {
  ...SOURCES,
  wish: "Wish",
  direct: "Direct",
  google: "Google",
  x: "X",
};

/** Reads well before "visitors" in a heading. */
export function sourceNoun(source: string): string {
  return TITLE_NOUNS[source] ?? (source || "Unknown");
}

export const STATE_LABELS: Record<CatalogOccasion["status"], string> = {
  off: "Off",
  scheduled: "Scheduled",
  live: "Live now",
  ended: "Ended",
};

export const STEP_LABELS: Record<StepName, string> = {
  maker_wanted: "Pressed Create a wish",
  maker_opened: "Signed in and opened the maker",
  design_chosen: "Chose an occasion and design",
  words_done: "Finished the words",
  wish_created: "Made the wish",
  wish_shared: "Sent it",
  wish_opened: "It was opened",
};

export const PROBLEM_LABELS: Record<ProblemName, string> = {
  photo_upload: "Photo upload failed",
  mic_blocked: "Microphone blocked",
  create_failed: "Wish could not be made",
  opened_expired: "Opened after it expired",
};

/** India's states and union territories by ISO 3166-2 code, as the hosting headers give them. */
const STATES: Record<string, string> = Object.fromEntries(
  (
    "AN:Andaman and Nicobar,AP:Andhra Pradesh,AR:Arunachal Pradesh,AS:Assam,BR:Bihar," +
    "CH:Chandigarh,CT:Chhattisgarh,CG:Chhattisgarh,DH:Dadra, Nagar Haveli and Daman and Diu," +
    "DL:Delhi,GA:Goa,GJ:Gujarat,HP:Himachal Pradesh,HR:Haryana,JH:Jharkhand," +
    "JK:Jammu and Kashmir,KA:Karnataka,KL:Kerala,LA:Ladakh,LD:Lakshadweep,MH:Maharashtra," +
    "ML:Meghalaya,MN:Manipur,MP:Madhya Pradesh,MZ:Mizoram,NL:Nagaland,OR:Odisha,OD:Odisha," +
    "PB:Punjab,PY:Puducherry,RJ:Rajasthan,SK:Sikkim,TG:Telangana,TS:Telangana," +
    "TN:Tamil Nadu,TR:Tripura,UP:Uttar Pradesh,UT:Uttarakhand,UK:Uttarakhand,WB:West Bengal"
  )
    .split(/,(?=[A-Z]{2}:)/)
    .map((entry) => entry.split(":")),
);

export function stateName(code: string): string {
  return STATES[code.toUpperCase()] ?? code;
}
