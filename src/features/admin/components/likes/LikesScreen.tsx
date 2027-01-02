"use client";

import React from "react";
import { occasionLabel } from "@/features/builder/lib/occasions";
import { useReport } from "../../hooks/use-admin";
import { useRange } from "../../hooks/use-range";
import { fraction, plural, shareText } from "../../lib/numbers";
import type { LikesReport } from "../../report-types";
import { BarList } from "../charts/BarList";
import { PageHeader } from "../shell/PageHeader";
import { Panel } from "../shell/Panel";
import { ReportView } from "../shell/ReportView";
import { DesignTable } from "./DesignTable";
import { HeatMap } from "./HeatMap";

function extraRows(extras: LikesReport["extras"]) {
  return [
    { label: "A photo", ...extras.photo },
    { label: "Sent to many people", ...extras.sentToMany },
    { label: "A voice message", ...extras.voice },
    { label: "A suggested message, unchanged", ...extras.suggestedUnchanged },
  ].map(({ label, count, total }) => ({
    label,
    value: count,
    text: shareText(count, total),
    fill: fraction(count, total),
  }));
}

export function LikesScreen(): React.ReactElement {
  const { range } = useRange();
  const query = useReport("likes", range.from, range.to);

  return (
    <>
      <PageHeader
        title="What people like"
        subtitle="Picking a design shows interest. Finishing it and getting a reaction shows they liked it."
        withRange
      />
      <ReportView query={query} isEmpty={(d) => d.designs.length === 0 && d.extras.wishes === 0}>
        {(data) => (
          <>
            <DesignTable designs={data.designs} />
            {/* Both widths in px: Tailwind cannot order a px breakpoint against a rem one. */}
            <div className="grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
              <Panel title="Occasions" note="Wishes made in this period.">
                <BarList
                  rows={data.occasions.map((o) => ({
                    label: occasionLabel(o.occasion) || o.occasion,
                    value: o.wishes,
                  }))}
                />
              </Panel>
              <Panel
                title="What they add"
                note={`Share of ${plural(data.extras.wishes, "wish", "wishes")}.`}
              >
                <BarList rows={extraRows(data.extras)} />
              </Panel>
              <div className="min-w-0 min-[768px]:col-span-2 min-[1200px]:col-span-1">
                <HeatMap times={data.times} />
              </div>
            </div>
          </>
        )}
      </ReportView>
    </>
  );
}
