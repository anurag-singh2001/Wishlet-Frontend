"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Badge, Button, Skeleton } from "@/components/ui";
import { occasionLabel } from "@/features/builder/lib/occasions";
import { getWishStats } from "@/lib/api";
import { removeWishToken } from "@/lib/wish-tokens";
import { useWishEnd } from "@/features/wishes/hooks/use-wish-end";
import { isOver, saysGone, shownEnd } from "@/features/wishes/lib/expiry-source";
import { useNow } from "@/lib/expiry";
import { ExpiryChip } from "@/features/wishes/components/ExpiryChip";
import { useListedWishes } from "@/features/wishes/hooks/use-listed-wishes";
import { newestOpen } from "@/features/wishes/lib/newest";
import type { ListedWish } from "@/features/wishes/types";

function formatDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function label(occasion?: string): string {
  if (!occasion) return "";
  const text = occasion.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Row({
  wish,
  onGone,
}: {
  wish: ListedWish;
  onGone: (slug: string) => void;
}): React.JSX.Element {
  const stats = useQuery({
    queryKey: ["wish-stats", wish.slug],
    queryFn: () => getWishStats(wish.slug, wish.token),
    enabled: !wish.summary,
    staleTime: 60_000,
    retry: false,
  });
  const data = wish.summary ?? stats.data;
  const gone = stats.isError && saysGone(stats.error);
  // A refusal hides the row but keeps the token.
  const hidden = gone || (stats.isError && stats.error.message === "FORBIDDEN");
  useEffect(() => {
    if (gone) removeWishToken(wish.slug);
    if (hidden) onGone(wish.slug);
  }, [gone, hidden, wish.slug, onGone]);
  const end = useWishEnd(wish, stats.data);
  const meta = [
    wish.theme?.occasionName || occasionLabel(wish.occasion) || label(wish.occasion),
    formatDate(wish.createdAt),
  ]
    .filter(Boolean)
    .join(" · ");
  if (isOver(end)) return <></>;
  return (
    <Link
      href="/wishes"
      className="flex items-center gap-3 rounded-[20px] border border-hairline bg-surface p-3.5"
    >
      <span className="h-10 w-10 flex-none rounded-xl bg-brand-soft" aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col">
        <strong className="truncate text-base">
          {wish.recipientName ? `For ${wish.recipientName}` : "Your wish"}
        </strong>
        {meta && <span className="text-[13px] text-muted">{meta}</span>}
        <ExpiryChip expiresAt={shownEnd(end)} />
      </span>
      {data ? (
        <Badge>
          {data.viewCount} {data.viewCount === 1 ? "view" : "views"}
        </Badge>
      ) : (
        !stats.isError && <Skeleton className="h-7 w-16 rounded-full" />
      )}
    </Link>
  );
}

export function AppRecentWishes(): React.JSX.Element {
  const { wishes, drop, failed, retry } = useListedWishes();
  const now = useNow();
  if (wishes === null || now === null) {
    return (
      <div role="status" aria-label="Loading your wishes" className="flex flex-col gap-3">
        <Skeleton className="h-[84px] w-full rounded-[20px]" />
        <Skeleton className="h-[84px] w-full rounded-[20px]" />
      </div>
    );
  }
  const newest = newestOpen(wishes, 3, now);
  return (
    <div className="flex flex-col gap-3">
      {failed && (
        <div
          role="alert"
          className="rounded-[20px] border border-hairline bg-surface p-4 text-center"
        >
          <p className="font-bold">We couldn&apos;t load your wishes</p>
          <p className="mb-3 mt-1 text-sm text-muted">Check your connection and try again.</p>
          <Button variant="secondary" fullWidth onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {newest.map((w) => (
        <Row key={w.slug} wish={w} onGone={drop} />
      ))}
      {newest.length === 0 && !failed && (
        <div className="rounded-[20px] border border-dashed border-hairline bg-surface p-6 text-center">
          <p className="font-bold">No wishes yet</p>
          <p className="mt-1 text-sm text-muted">Make your first one and it will show up here.</p>
        </div>
      )}
      {newest.length > 0 && (
        <Button href="/build" variant="secondary" fullWidth>
          Make another
        </Button>
      )}
    </div>
  );
}
