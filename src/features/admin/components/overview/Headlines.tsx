import React from "react";
import { Card } from "@/components/ui";
import {
  countChange,
  formatCount,
  NONE_YET,
  percent,
  shareChange,
  TOO_FEW,
  type Change,
} from "../../lib/numbers";
import type { OverviewReport, Share } from "../../report-types";

const TONES: Record<Change["direction"], string> = {
  up: "text-success",
  down: "text-danger",
  same: "text-muted",
  none: "text-muted",
};

interface Tile {
  label: string;
  value: string;
  change: Change | null;
  detail: string;
}

function countTile(label: string, current: number, previous: number | null): Tile {
  const change = countChange(current, previous);
  const compared = previous !== null && change?.direction !== "none";
  return {
    label,
    value: formatCount(current),
    change,
    detail: compared ? `from ${formatCount(previous)}` : "",
  };
}

function shareTile(label: string, current: Share, previous: Share | null, noun: string): Tile {
  const value = percent(current.count, current.total);
  const counts = `${formatCount(current.count)} of ${formatCount(current.total)} ${noun}`;
  return {
    label,
    value: value ?? formatCount(current.count),
    change: shareChange(current, previous),
    detail: current.total === 0 ? NONE_YET : value === null ? `${counts}. ${TOO_FEW}` : counts,
  };
}

export function Headlines({ data }: { data: OverviewReport }): React.ReactElement {
  const { visitors, wishes, wishesOpened, madeAfterWish } = data;
  const tiles: Tile[] = [
    countTile("Visitors", visitors.current, visitors.previous),
    countTile("Wishes made", wishes.current, wishes.previous),
    shareTile("Wishes that were opened", wishesOpened.current, wishesOpened.previous, "wishes"),
    shareTile(
      "Made one after getting one",
      madeAfterWish.current,
      madeAfterWish.previous,
      "visitors",
    ),
  ];
  return (
    <Card as="section" className="grid grid-cols-2 gap-x-3 gap-y-5 min-[1100px]:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="min-w-0">
          <h2 className="text-sm text-muted">{t.label}</h2>
          <p className="font-display text-[32px] font-extrabold text-ink">{t.value}</p>
          <p className="text-[13px] text-muted">
            {t.change && <strong className={TONES[t.change.direction]}>{t.change.text} </strong>}
            {t.detail}
          </p>
        </div>
      ))}
    </Card>
  );
}
