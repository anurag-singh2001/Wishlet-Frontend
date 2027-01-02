import { useState } from "react";
import { useBlockUser, useDeleteWish } from "../../hooks/use-admin";
import type { AdminOwner, AdminWish } from "../../types";
import type { NoticeState } from "../Notice";

interface Moderation {
  notice: NoticeState | null;
  busy: boolean;
  deleting: boolean;
  blocking: boolean;
  toDelete: AdminWish | null;
  toBlock: AdminOwner | null;
  askDelete: (wish: AdminWish) => void;
  /** Blocking asks first; unblocking happens at once. */
  toggleBlock: (wish: AdminWish) => void;
  confirmDelete: () => void;
  confirmBlock: () => void;
  closeDelete: () => void;
  closeBlock: () => void;
}

export function useModeration(): Moderation {
  const [toDelete, setToDelete] = useState<AdminWish | null>(null);
  const [toBlock, setToBlock] = useState<AdminOwner | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const del = useDeleteWish();
  const block = useBlockUser();
  const onError = (e: Error): void => setNotice({ tone: "error", text: e.message });

  const setBlocked = (owner: AdminOwner, blocked: boolean): void =>
    block.mutate(
      { id: owner.id, blocked },
      {
        onSuccess: () =>
          setNotice({
            tone: "success",
            text: `${blocked ? "Blocked" : "Unblocked"} ${owner.email}`,
          }),
        onError,
        onSettled: () => setToBlock(null),
      },
    );

  return {
    notice,
    busy: del.isPending || block.isPending,
    deleting: del.isPending,
    blocking: block.isPending,
    toDelete,
    toBlock,
    askDelete: setToDelete,
    toggleBlock: ({ owner }) => {
      if (!owner) return;
      if (owner.blockedAt) setBlocked(owner, false);
      else setToBlock(owner);
    },
    confirmDelete: () => {
      if (!toDelete) return;
      del.mutate(toDelete.id, {
        onSuccess: () => setNotice({ tone: "success", text: `Deleted ${toDelete.slug}` }),
        onError,
        onSettled: () => setToDelete(null),
      });
    },
    confirmBlock: () => {
      if (toBlock) setBlocked(toBlock, true);
    },
    closeDelete: () => setToDelete(null),
    closeBlock: () => setToBlock(null),
  };
}
