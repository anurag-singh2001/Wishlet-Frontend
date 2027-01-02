import type { ProblemName } from "@/features/admin/report-types";

export type StopReason =
  "nothing_typed" | "typed" | "pressed_back" | "photo_upload" | "mic_blocked";

export interface MockVisit {
  /** India date the visit started. */
  date: string;
  hour: number;
  visitor: string;
  source: string;
  campaign: string;
  region: string;
  device: "android" | "iphone" | "desktop" | "other";
  /** 0 none, 1 wanted, 2 maker, 3 design, 4 words, 5 made, 6 shared, 7 opened. */
  depth: number;
  templateId: string;
  occasion: string;
  stop: StopReason | null;
  photo: boolean;
  voice: boolean;
  many: boolean;
  suggested: boolean;
  reacted: boolean;
  problems: ProblemName[];
}
