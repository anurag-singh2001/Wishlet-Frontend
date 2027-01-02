import React from "react";
import { templateName } from "@/features/builder/lib/occasions";
import { useReport } from "../../hooks/use-admin";
import { useRange } from "../../hooks/use-range";
import { sourceLabel } from "../../lib/labels";
import { plural } from "../../lib/numbers";
import { BarList, type BarRow } from "../charts/BarList";
import { Panel } from "../shell/Panel";

const TOP = 5;

function body(loading: boolean, failed: boolean, rows: BarRow[]): React.ReactElement {
  if (loading) return <p className="text-sm text-muted">Loading...</p>;
  if (failed) return <p className="text-sm text-danger">Couldn&apos;t load this.</p>;
  return <BarList rows={rows} />;
}

export function TopLists(): React.ReactElement {
  const { range } = useRange();
  const sources = useReport("sources", range.from, range.to);
  const likes = useReport("likes", range.from, range.to);
  const from = (sources.data?.sources ?? [])
    .slice(0, TOP)
    .map((s) => ({ label: sourceLabel(s.source), value: s.visitors }));
  const designs = (likes.data?.designs ?? [])
    .filter((d) => d.made > 0)
    .slice(0, TOP)
    .map((d) => ({
      label: templateName(d.templateId) || d.templateId,
      value: d.made,
      text: plural(d.made, "wish", "wishes"),
    }));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Where visitors came from">{body(sources.isPending, !sources.data, from)}</Panel>
      <Panel title="Designs used most">{body(likes.isPending, !likes.data, designs)}</Panel>
    </div>
  );
}
