import React from "react";
import { STATE_LABELS } from "../lib/labels";
import type { CatalogOccasion } from "../types";

const STYLES: Record<CatalogOccasion["status"], string> = {
  off: "bg-hairline text-ink",
  scheduled: "bg-[#FFF3D6] text-[#7A5200]",
  live: "bg-[#DDF5E4] text-[#14653A]",
  ended: "bg-hairline text-muted",
};

export function StatusPill({ status }: { status: CatalogOccasion["status"] }): React.ReactElement {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${STYLES[status]}`}
    >
      {STATE_LABELS[status]}
    </span>
  );
}
