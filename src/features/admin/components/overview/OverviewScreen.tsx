"use client";

import React from "react";
import { useReport } from "../../hooks/use-admin";
import { useRange } from "../../hooks/use-range";
import { longDay } from "../../lib/dates";
import { comparedWith } from "../../lib/range";
import { PageHeader } from "../shell/PageHeader";
import { ReportView } from "../shell/ReportView";
import { DayChart } from "./DayChart";
import { Headlines } from "./Headlines";
import { TopLists } from "./TopLists";
import { WorthALook } from "./WorthALook";

export function OverviewScreen(): React.ReactElement {
  const { range } = useRange();
  const query = useReport("overview", range.from, range.to);
  const compared = query.data && query.data.visitors.previous !== null;
  const dates = `${longDay(range.from)} to ${longDay(range.to)}`;
  const subtitle = compared ? `${dates}, ${comparedWith(range.days)}.` : `${dates}.`;

  return (
    <>
      <PageHeader title="Overview" subtitle={subtitle} withRange />
      <ReportView query={query} isEmpty={(d) => d.visitors.current === 0 && d.wishes.current === 0}>
        {(data) => (
          <>
            <Headlines data={data} />
            <div className="grid gap-4 min-[1100px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <DayChart
                days={data.perDay}
                countingSince={data.countingSince}
                totals={{ visitors: data.visitors.current, wishes: data.wishes.current }}
              />
              <WorthALook />
            </div>
            <TopLists />
          </>
        )}
      </ReportView>
    </>
  );
}
