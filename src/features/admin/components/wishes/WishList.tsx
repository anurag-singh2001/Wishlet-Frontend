import React, { useState } from "react";
import { Badge, Card } from "@/components/ui";
import { occasionLabel, templateName } from "@/features/builder/lib/occasions";
import { timeLeft } from "../../lib/dates";
import { formatCount, plural } from "../../lib/numbers";
import type { AdminWish } from "../../types";
import { PreviewLink } from "../shell/PreviewLink";
import { CELL, HEAD, TABLE } from "../sources/table";
import { WishActions, type WishHandlers } from "./WishActions";

const design = (w: AdminWish): string =>
  templateName(w.templateId) || occasionLabel(w.occasion) || w.templateId;

const link = (w: AdminWish): React.ReactElement => (
  <PreviewLink
    href={`/w/${encodeURIComponent(w.slug)}`}
    className="inline-flex min-h-11 items-center break-all font-bold text-brand underline"
  >
    {w.slug}
  </PreviewLink>
);

const maker = (w: AdminWish): React.ReactElement => (
  <span className="flex flex-wrap items-center gap-2 break-all">
    {w.owner ? w.owner.email : "Guest (no owner)"}
    {w.owner?.blockedAt && <Badge tone="party">Blocked</Badge>}
  </span>
);

/** A table on wide screens, cards otherwise. */
export function WishList({
  items,
  ...handlers
}: WishHandlers & { items: AdminWish[] }): React.ReactElement {
  const [now] = useState(() => Date.now());
  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2 min-[1200px]:hidden">
        {items.map((w) => (
          <Card as="li" key={w.id} className="flex min-w-0 flex-col gap-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              {link(w)}
              <span className="text-[13px] text-muted">{timeLeft(w.expiresAt, now)}</span>
            </div>
            <p className="text-sm text-ink">
              {design(w)}, opened {plural(w.viewCount, "time")}
            </p>
            <div className="text-sm text-muted">{maker(w)}</div>
            <WishActions wish={w} {...handlers} />
          </Card>
        ))}
      </ul>
      <Card className="hidden overflow-x-auto min-[1200px]:block">
        <table className={TABLE}>
          <thead>
            <tr>
              {["Wish", "Design", "Made by", "Opens", "Closes", "Actions"].map((h) => (
                <th key={h} className={`${HEAD} ${h === "Opens" ? "text-right" : "text-left"}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((w) => (
              <tr key={w.id}>
                <td className={CELL}>{link(w)}</td>
                <td className={CELL}>{design(w)}</td>
                <td className={CELL}>{maker(w)}</td>
                <td className={`${CELL} text-right`}>{formatCount(w.viewCount)}</td>
                <td className={CELL}>{timeLeft(w.expiresAt, now)}</td>
                <td className={CELL}>
                  <WishActions wish={w} {...handlers} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
