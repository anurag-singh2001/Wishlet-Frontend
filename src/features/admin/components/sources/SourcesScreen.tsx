"use client";

import React, { useState } from "react";
import { Button, Sheet } from "@/components/ui";
import { useReport } from "../../hooks/use-admin";
import { useRange } from "../../hooks/use-range";
import { PageHeader } from "../shell/PageHeader";
import { Panel } from "../shell/Panel";
import { ReportView } from "../shell/ReportView";
import { Audience } from "./Audience";
import { CampaignTable } from "./CampaignTable";
import { LinkMaker } from "./LinkMaker";
import { SourceTable } from "./SourceTable";

export function SourcesScreen(): React.ReactElement {
  const { range } = useRange();
  const query = useReport("sources", range.from, range.to);
  const [making, setMaking] = useState(false);

  return (
    <>
      <PageHeader
        title="Where people come from"
        subtitle="Which places bring visitors, and which bring people who finish a wish."
        withRange
      />
      <ReportView query={query} isEmpty={(d) => d.sources.length === 0}>
        {(data) => (
          <>
            <SourceTable sources={data.sources} />
            <div className="grid gap-4 min-[1100px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <Panel
                title="Your posts and links"
                note="Each tracked link shows what that one post brought."
              >
                <CampaignTable rows={data.campaigns} />
              </Panel>
              <Panel
                title="Make a tracked link"
                note="Use it in a bio, a story or a post."
                className="hidden md:block"
              >
                <LinkMaker idPrefix="link" />
              </Panel>
            </div>
            <Audience data={data} />
          </>
        )}
      </ReportView>
      {/* Outside the report, so a link can be made before anything is counted. */}
      <div className={query.data?.sources.length ? "md:hidden" : ""}>
        <Button fullWidth onClick={() => setMaking(true)}>
          Make a tracked link
        </Button>
      </div>
      <Sheet open={making} onClose={() => setMaking(false)} title="Make a tracked link">
        <LinkMaker idPrefix="sheet-link" />
      </Sheet>
    </>
  );
}
