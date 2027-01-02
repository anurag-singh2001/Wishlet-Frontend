import React from "react";
import Link from "next/link";
import { templateName } from "@/features/builder/lib/occasions";
import { useReport } from "../../hooks/use-admin";
import { useRange } from "../../hooks/use-range";
import { MIN_GROUP, worthALook } from "../../lib/worth";
import { Panel } from "../shell/Panel";

export function WorthALook(): React.ReactElement {
  const { range, href } = useRange();
  const journey = useReport("journey", range.from, range.to);
  const sources = useReport("sources", range.from, range.to);
  const likes = useReport("likes", range.from, range.to);
  const queries = [journey, sources, likes];
  const lines = worthALook(
    journey.data?.steps ?? [],
    sources.data?.sources ?? [],
    likes.data?.designs ?? [],
    (id) => templateName(id) || id,
  );

  return (
    <Panel title="Worth a look">
      {queries.some((q) => q.isPending) ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : (
        <>
          {queries.some((q) => !q.data) && (
            <p role="alert" className="text-sm text-danger">
              Some numbers couldn&apos;t load, so lines may be missing.
            </p>
          )}
          {lines.length === 0 && (
            <p className="text-sm text-muted">
              Nothing stands out. A line shows only when each group in it has at least {MIN_GROUP}.
            </p>
          )}
          <ul className="flex flex-col divide-y divide-hairline">
            {lines.map((line) => (
              <li key={line.path} className="py-3 first:pt-0">
                <h3 className="text-[15px] font-extrabold text-ink">{line.title}</h3>
                <p className="mt-1 text-sm text-muted">{line.body}</p>
                <Link
                  href={href(line.path)}
                  className="inline-flex min-h-11 items-center text-sm font-bold text-brand underline"
                >
                  {line.link}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
