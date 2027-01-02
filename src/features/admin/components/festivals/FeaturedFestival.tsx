import React, { useState } from "react";
import { Card, Field, Input } from "@/components/ui";
import { dateOnly, toIso } from "../../lib/catalog";
import { festivalDaysLeft, longDay } from "../../lib/dates";
import { resultView, type ReportLoad } from "../../lib/festival-results";
import type { FestivalResult } from "../../report-types";
import type { CatalogOccasion } from "../../types";
import { PreviewLink } from "../shell/PreviewLink";
import { StatusPill } from "../StatusPill";
import { Toggle } from "../Toggle";
import { useAuth } from "@/features/auth/use-auth";
import { useUnsaved } from "../shell/unsaved";
import { Numbers } from "./Numbers";

interface FeaturedFestivalProps {
  occasion: CatalogOccasion;
  result: FestivalResult | undefined;
  today: string;
  load: ReportLoad;
  onChange: (patch: Partial<CatalogOccasion>) => void;
}

function dates(o: CatalogOccasion, today: string): string {
  const [start, end] = [dateOnly(o.startsAt), dateOnly(o.endsAt)];
  if (!start && !end) return "No dates set.";
  const span = `${start ? longDay(start) : "No start"} to ${end ? longDay(end) : "no end"}.`;
  const left = o.status === "live" ? festivalDaysLeft(end, today) : null;
  return left ? `${span} ${left}.` : span;
}

export function FeaturedFestival(props: FeaturedFestivalProps): React.ReactElement {
  const { occasion: o, result, today, load, onChange } = props;
  const { native } = useAuth();
  const { dirty } = useUnsaved();
  const [refused, setRefused] = useState(false);
  const id = `fest-${o.id}`;

  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 font-display text-[20px] font-extrabold text-ink">
            {o.label}
            <StatusPill status={o.status} />
          </h2>
          <p className="text-sm text-muted">{dates(o, today)}</p>
        </div>
        <PreviewLink
          href={`/?festival=${encodeURIComponent(o.id)}`}
          appHref={`/app?festival=${encodeURIComponent(o.id)}`}
          className="inline-flex min-h-11 items-center rounded-control border border-hairline px-4 text-sm font-bold text-ink"
          // The app opens the preview in this window, which would drop the edits.
          onClick={(e) => {
            setRefused(native && dirty);
            if (native && dirty) e.preventDefault();
          }}
        >
          Preview
        </PreviewLink>
      </div>
      {refused && dirty && (
        <p role="alert" className="text-sm font-semibold text-danger">
          Save your changes first, then open the preview.
        </p>
      )}
      <Numbers view={resultView(result, o, load)} />
      <Toggle label="Publish" checked={o.enabled} onChange={(enabled) => onChange({ enabled })} />
      <div className="grid gap-3 xs:grid-cols-2">
        <Field id={`${id}-start`} label="Starts">
          <Input
            id={`${id}-start`}
            type="date"
            className="text-base"
            value={dateOnly(o.startsAt)}
            onChange={(e) => onChange({ startsAt: toIso(e.target.value, false) })}
          />
        </Field>
        <Field id={`${id}-end`} label="Ends (end of day)">
          <Input
            id={`${id}-end`}
            type="date"
            className="text-base"
            value={dateOnly(o.endsAt)}
            onChange={(e) => onChange({ endsAt: toIso(e.target.value, true) })}
          />
        </Field>
      </div>
      <div>
        <Toggle
          label="Festive look on the site"
          checked={o.festiveLook}
          onChange={(festiveLook) => onChange({ festiveLook })}
        />
        <p className="text-[13px] text-muted">
          Only one festive look shows at a time; the festival that starts later wins.
        </p>
      </div>
    </Card>
  );
}
