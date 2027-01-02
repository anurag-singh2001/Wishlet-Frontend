"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui";
import { useAdminConfig, useReport } from "../../hooks/use-admin";
import { useRange } from "../../hooks/use-range";
import type { CatalogOccasion } from "../../types";
import { CoreOccasionList } from "../CoreOccasionList";
import { Notice } from "../Notice";
import { useUnsavedEdits } from "../shell/unsaved";
import { PageHeader } from "../shell/PageHeader";
import { FeaturedFestival } from "./FeaturedFestival";
import { FestivalList } from "./FestivalList";
import { useCatalogDraft } from "./use-catalog-draft";

function Editor({ initial }: { initial: CatalogOccasion[] }): React.ReactElement {
  const { range, today } = useRange();
  const report = useReport("festivals", range.from, range.to);
  const { draft, notice, saving, dirty, patch, save } = useCatalogDraft(initial);
  useUnsavedEdits(dirty);
  const load = report.data ? "ready" : report.isPending ? "loading" : "failed";
  const festivals = draft.filter((o) => o.kind === "festival");
  const [picked, setPicked] = useState(
    () => (festivals.find((o) => o.status === "live") ?? festivals[0])?.id ?? "",
  );
  const featured = festivals.find((o) => o.id === picked);
  const results = report.data?.festivals ?? [];

  return (
    <>
      {load === "failed" && (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-danger">
            Couldn&apos;t load festival results. You can still change the settings.
          </p>
          <Button size="sm" variant="secondary" onClick={() => void report.refetch()}>
            Try again
          </Button>
        </div>
      )}
      {featured && (
        <FeaturedFestival
          key={featured.id}
          occasion={featured}
          result={results.find((r) => r.id === featured.id)}
          today={today}
          load={load}
          onChange={(change) => patch(featured.id, change)}
        />
      )}
      <FestivalList
        festivals={festivals}
        results={results}
        load={load}
        selected={picked}
        onSelect={setPicked}
      />
      <CoreOccasionList occasions={draft.filter((o) => o.kind === "core")} onChange={patch} />
      {/* One save covers every festival and core occasion. */}
      <div className="sticky bottom-[var(--admin-bar)] flex flex-wrap items-center gap-3 bg-ground py-3">
        <Button loading={saving} onClick={save}>
          Save changes
        </Button>
        <Notice notice={notice} />
      </div>
    </>
  );
}

export function FestivalsScreen(): React.ReactElement {
  const { data } = useAdminConfig();
  return (
    <>
      <PageHeader
        title="Festivals"
        subtitle="Turn a festival on, set its dates, and see how it did."
      />
      {data && <Editor initial={data.catalog.occasions} />}
    </>
  );
}
