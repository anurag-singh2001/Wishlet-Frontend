import React from "react";
import { Button } from "@/components/ui";
import type { AdminWish } from "../../types";

export interface WishHandlers {
  busy: boolean;
  onDelete: (wish: AdminWish) => void;
  onToggleBlock: (wish: AdminWish) => void;
}

export function WishActions({
  wish,
  busy,
  onDelete,
  onToggleBlock,
}: WishHandlers & { wish: AdminWish }): React.ReactElement {
  return (
    <div className="flex gap-2">
      {wish.owner && (
        <Button
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() => onToggleBlock(wish)}
          className="flex-1"
        >
          {wish.owner.blockedAt ? "Unblock" : "Block"}
        </Button>
      )}
      <Button
        size="sm"
        variant="danger"
        disabled={busy}
        onClick={() => onDelete(wish)}
        className="flex-1"
      >
        Delete
      </Button>
    </div>
  );
}
