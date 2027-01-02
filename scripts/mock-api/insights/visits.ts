/** Made-up visits. Every report is worked out from these, so the screens agree. */
import { addDays, indiaDate } from "@/features/admin/lib/dates";
import type { StopReason, MockVisit } from "./types";

export type DataSet = "full" | "empty" | "tiny";
export const DATA_SETS: DataSet[] = ["full", "empty", "tiny"];
const DAYS = 30;

type Weighted<T> = [T, number][];

/** [source, share of visits, chance of wanting to make a wish] */
const SOURCES: Weighted<[string, number]> = [
  [["wish", 0.25], 44],
  [["instagram", 0.5], 22],
  [["direct", 0.7], 16],
  [["google", 0.92], 8],
  [["linkedin", 0.5], 6],
  [["app", 0.9], 4],
];

/** [design, occasion, chance of finishing the words] */
const DESIGNS: Weighted<[string, string, number]> = [
  [["newyear-midnight", "newyear", 0.86], 34],
  [["christmas-snowglobe", "christmas", 0.8], 16],
  [["birthday-neon", "birthday", 0.81], 12],
  [["birthday-minimal", "birthday", 0.5], 12],
  [["anniversary-elegant", "anniversary", 0.77], 8],
  [["anniversary-cinematic", "anniversary", 0.83], 5],
  [["thank-you-botanical", "thank-you", 0.78], 5],
  [["sorry-rain-to-sun", "sorry", 0.7], 3],
  [["custom-canvas", "custom", 0.72], 5],
];

const REGIONS: Weighted<string> = [
  ["IN:MH", 17],
  ["IN:DL", 15],
  ["IN:UP", 12],
  ["IN:KA", 11],
  ["IN:GJ", 7],
  ["IN:TN", 6],
  ["IN:WB", 5],
  ["IN:RJ", 4],
  ["IN:", 3],
  ["outside", 16],
  ["unknown", 1],
];
const DEVICES: Weighted<MockVisit["device"]> = [
  ["android", 66],
  ["iphone", 19],
  ["desktop", 14],
  ["other", 1],
];
const STOPS: Weighted<StopReason> = [
  ["nothing_typed", 45],
  ["typed", 9],
  ["pressed_back", 28],
  ["photo_upload", 12],
  ["mic_blocked", 6],
];
const HOURS: Weighted<number> = [
  [0, 8],
  [2, 2],
  [5, 2],
  [8, 5],
  [11, 9],
  [13, 11],
  [16, 13],
  [19, 20],
  [21, 24],
  [23, 12],
];

function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

function pick<T>(next: () => number, list: Weighted<T>): T {
  let left = next() * list.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [value, weight] of list) if ((left -= weight) < 0) return value;
  return list[list.length - 1][0];
}

function visit(next: () => number, date: string, visitor: string): MockVisit {
  const [source, wants] = pick(next, SOURCES);
  const [templateId, occasion, finishes] = pick(next, DESIGNS);
  // How far the visit got; each step needs the one before it.
  const chances = [wants, 0.8, 0.83, finishes, 0.92, 0.85, 0.88];
  let depth = 0;
  while (depth < chances.length && next() < chances[depth]) depth++;
  const campaigns = source === "instagram" || source === "linkedin";
  const campaign =
    campaigns && next() < 0.6 ? (next() < 0.7 ? "newyear-reel" : "christmas-reel") : "";
  const stop = depth === 3 ? pick(next, STOPS) : null;
  const problems: MockVisit["problems"] = [];
  if (stop === "photo_upload" || stop === "mic_blocked") problems.push(stop);
  if (stop === "photo_upload" && next() < 0.4) problems.push(stop);
  if (depth === 4 && next() < 0.1) problems.push("create_failed");
  if (source === "wish" && next() < 0.06) problems.push("opened_expired");
  return {
    date,
    hour: pick(next, HOURS),
    visitor,
    source,
    campaign,
    region: pick(next, REGIONS),
    device: pick(next, DEVICES),
    depth,
    templateId,
    occasion,
    stop,
    photo: next() < 0.58,
    voice: next() < 0.21,
    many: next() < 0.37,
    suggested: next() < 0.18,
    reacted: depth >= 7 && next() < 0.33,
    problems,
  };
}

/** `full`: 30 days. `tiny`: 12 visitors. `empty`: nothing counted yet. */
export function mockVisits(set: DataSet, today = indiaDate(new Date())): MockVisit[] {
  if (set === "empty") return [];
  const next = random(20261);
  if (set === "tiny") {
    return Array.from({ length: 12 }, (_, i) => visit(next, addDays(today, -(i % 5)), `t${i}`));
  }
  const visits: MockVisit[] = [];
  let visitors = 0;
  for (let day = 0; day < DAYS; day++) {
    const date = addDays(today, day - DAYS + 1);
    // A slow rise with a burst in the last week.
    const count = Math.round(20 + day * 2 + (day > 22 ? (day - 22) * 18 : 0) + next() * 20);
    for (let i = 0; i < count; i++) {
      // About one visit in eight is someone coming back.
      const back = visitors > 0 && next() < 0.12;
      const id = back ? Math.floor(next() * visitors) : visitors++;
      visits.push(visit(next, date, `v${id}`));
    }
  }
  return visits;
}
