import React from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { Button, Card, Skeleton } from "@/components/ui";
import { fullDay } from "../../lib/dates";
import type { ReportHeader } from "../../report-types";

interface ReportViewProps<T> {
  query: UseQueryResult<T>;
  isEmpty: (data: T) => boolean;
  children: (data: T) => React.ReactNode;
}

const message = (text: string): React.ReactElement => (
  <Card className="text-center text-muted">{text}</Card>
);

/** Loading, failure and the honest empty states that every report shares. */
export function ReportView<T extends ReportHeader>({
  query,
  isEmpty,
  children,
}: ReportViewProps<T>): React.ReactElement {
  const { data, isPending, refetch } = query;
  if (isPending) return <Skeleton className="h-72 motion-reduce:animate-none" />;
  if (!data) {
    return (
      <Card role="alert" className="flex flex-col items-center gap-3 text-center">
        <p className="text-danger">Couldn&apos;t load these numbers.</p>
        <Button variant="secondary" onClick={() => void refetch()}>
          Try again
        </Button>
      </Card>
    );
  }
  const { countingSince, from } = data;
  if (countingSince === null) return message("Nothing has been counted yet.");
  return (
    <>
      {countingSince > from && (
        <p className="text-sm font-semibold text-muted">
          Counting started on {fullDay(countingSince)}.
        </p>
      )}
      {isEmpty(data) ? message("No visits in these days.") : children(data)}
    </>
  );
}
