"use client";

import React from "react";
import { useReport } from "../../hooks/use-admin";
import { useRange } from "../../hooks/use-range";
import { writingRows } from "../../lib/journey";
import { plural } from "../../lib/numbers";
import { BarList } from "../charts/BarList";
import { PageHeader } from "../shell/PageHeader";
import { Panel } from "../shell/Panel";
import { ReportView } from "../shell/ReportView";
import { Problems } from "./Problems";
import { StepBars } from "./StepBars";

export function JourneyScreen(): React.ReactElement {
  const { range } = useRange();
  const query = useReport("journey", range.from, range.to);

  return (
    <>
      <PageHeader
        title="Where people stop"
        subtitle="Each step of making a wish, and how many visits are left."
        withRange
      />
      <ReportView
        query={query}
        isEmpty={(d) =>
          d.steps.every((s) => s.visits === 0) && d.problems.every((p) => p.times === 0)
        }
      >
        {(data) => (
          <>
            <StepBars steps={data.steps} />
            <div className="grid gap-4 md:grid-cols-2">
              <Panel
                title="The writing step, up close"
                note={
                  data.stoppedWriting.total
                    ? `What ${plural(data.stoppedWriting.total, "visit")} that stopped here did last.`
                    : undefined
                }
              >
                {data.stoppedWriting.total ? (
                  <BarList rows={writingRows(data.stoppedWriting)} />
                ) : (
                  <p className="text-sm text-muted">No visits stopped at the writing step.</p>
                )}
              </Panel>
              <Problems rows={data.problems} />
            </div>
          </>
        )}
      </ReportView>
    </>
  );
}
