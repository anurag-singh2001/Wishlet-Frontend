"use client";

import React from "react";
import { Button, Field, Input, Skeleton } from "@/components/ui";
import { plural } from "../../lib/numbers";
import type { WishFilter } from "../../types";
import { Notice } from "../Notice";
import { PageHeader } from "../shell/PageHeader";
import { ConfirmSheet } from "./ConfirmSheet";
import { useModeration } from "./use-moderation";
import { useWishQuery } from "./use-wish-query";
import { WishList } from "./WishList";

const FILTERS: [WishFilter, string][] = [
  ["all", "All"],
  ["today", "Made today"],
  ["unopened", "Not opened yet"],
  ["blocked", "Blocked people"],
];

export function WishesScreen(): React.ReactElement {
  const list = useWishQuery();
  const { data, isPending, isPlaceholderData, input, filter, page, pages } = list;
  const mod = useModeration();

  return (
    <>
      <PageHeader
        title="Wishes and people"
        subtitle="Find a wish, remove it, or block the person who made it. Expired wishes are removed."
      />
      <Field id="mod-q" label="Search by wish link or email">
        <Input
          id="mod-q"
          type="search"
          className="text-base"
          value={input}
          onChange={(e) => list.setInput(e.target.value)}
        />
      </Field>
      <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
        {FILTERS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === filter}
            onClick={() => list.setFilter(id)}
            className="min-h-11 rounded-control border border-hairline bg-surface px-4 text-sm font-bold text-ink aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:text-brand-deep"
          >
            {label}
          </button>
        ))}
      </div>
      <Notice notice={mod.notice} />
      {isPending && <Skeleton className="h-48 motion-reduce:animate-none" />}
      {!isPending && !data && (
        <p role="alert" className="text-danger">
          Couldn&apos;t load wishes.
        </p>
      )}
      {data && (
        <>
          <h2 className="font-display text-[18px] font-extrabold text-ink">
            {data.total === 0 ? "No wishes found" : plural(data.total, "wish", "wishes")}
          </h2>
          <WishList
            items={data.items}
            // Rows from the search or filter before this one must not be acted on.
            busy={mod.busy || isPlaceholderData}
            onDelete={mod.askDelete}
            onToggleBlock={mod.toggleBlock}
          />
        </>
      )}
      {(pages > 1 || page > 1) && (
        <div className="flex items-center justify-between">
          <Button
            size="sm"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => list.setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {page} of {pages}
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={page >= pages}
            onClick={() => list.setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
      <p className="text-sm text-muted">
        Messages, photos and names are never shown here. Open a wish to read it.
      </p>
      <ConfirmSheet
        open={mod.toDelete !== null}
        title="Delete this wish?"
        text={`${mod.toDelete?.slug ?? ""} and its photos and voice message will be removed permanently.`}
        action="Delete wish"
        loading={mod.deleting}
        onConfirm={mod.confirmDelete}
        onClose={mod.closeDelete}
      />
      <ConfirmSheet
        open={mod.toBlock !== null}
        title="Block this person?"
        text={`${mod.toBlock?.email ?? ""} will not be able to make new wishes or upload files. Wishes already made stay open. You can unblock them later.`}
        action="Block person"
        loading={mod.blocking}
        onConfirm={mod.confirmBlock}
        onClose={mod.closeBlock}
      />
    </>
  );
}
