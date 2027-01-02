/** Answers of `GET /api/v1/admin/insights/*` (see ../.docs/api.md, "Admin reports"). */
export interface ReportHeader {
  from: string;
  to: string;
  /** India date of the first visit, or null when nothing was counted yet. */
  countingSince: string | null;
}

export interface Share {
  count: number;
  total: number;
  share: number | null;
}

interface Compared<T> {
  current: T;
  previous: T | null;
}

export interface OverviewReport extends ReportHeader {
  previous: { from: string; to: string } | null;
  visitors: Compared<number>;
  wishes: Compared<number>;
  wishesOpened: Compared<Share>;
  madeAfterWish: Compared<Share>;
  perDay: { date: string; visitors: number; wishes: number }[];
}

export interface SourceRow {
  source: string;
  visitors: number;
  started: number;
  made: number;
  madeShare: number | null;
}

export type CampaignRow = SourceRow & { campaign: string };

export interface SourcesReport extends ReportHeader {
  sources: SourceRow[];
  campaigns: CampaignRow[];
  places: {
    states: { region: string; visitors: number }[];
    unknownState: number;
    outsideIndia: number;
    unknown: number;
  };
  devices: { android: number; iphone: number; desktop: number; other: number };
}

export interface DesignRow {
  templateId: string;
  occasion: string;
  chosen: number;
  finished: number;
  finishedShare: number | null;
  made: number;
  opened: number;
  reacted: number;
  reactedShare: number | null;
}

export interface LikesReport extends ReportHeader {
  designs: DesignRow[];
  occasions: { occasion: string; wishes: number }[];
  extras: {
    wishes: number;
    photo: Share;
    voice: Share;
    sentToMany: Share;
    suggestedUnchanged: Share;
  };
  /** Seven rows, Monday first, of eight 3-hour blocks from midnight, India time. */
  times: number[][];
}

export type StepName =
  | "maker_wanted"
  | "maker_opened"
  | "design_chosen"
  | "words_done"
  | "wish_created"
  | "wish_shared"
  | "wish_opened";

export type ProblemName = "photo_upload" | "mic_blocked" | "create_failed" | "opened_expired";

export interface JourneyReport extends ReportHeader {
  steps: { step: StepName; visits: number }[];
  stoppedWriting: {
    total: number;
    nothingTyped: number;
    typed: number;
    pressedBack: number;
    photoUpload: number;
    micBlocked: number;
  };
  problems: { kind: ProblemName; times: number; people: number }[];
}

export interface FestivalResult {
  id: string;
  label: string;
  startsAt: string | null;
  endsAt: string | null;
  status: "off" | "scheduled" | "live" | "ended";
  counted: "all" | "part" | "none";
  wishes: number | null;
  chosen: number | null;
  finished: number | null;
  finishedShare: number | null;
  opened: number | null;
  reacted: number | null;
  reactedShare: number | null;
  busiest: { date: string; hour: number; wishes: number } | null;
}

export interface FestivalsReport extends ReportHeader {
  festivals: FestivalResult[];
}

export interface Reports {
  overview: OverviewReport;
  sources: SourcesReport;
  likes: LikesReport;
  journey: JourneyReport;
  festivals: FestivalsReport;
}
