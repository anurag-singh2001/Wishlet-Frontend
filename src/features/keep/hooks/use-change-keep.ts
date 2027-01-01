import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { updateWishSettings, type WishStats } from "@/lib/api";
import type { OwnedWishSummary } from "@/lib/auth-api";
import { getWishToken, setWishExpiry } from "@/lib/wish-tokens";
import { keepError, keepFailure, toKeepFor, type KeepSelection } from "../lib/keep-for";

interface ChangeKeep {
  busy: boolean;
  error: string;
  /** The wish has ended or is gone: trying again cannot help. */
  gone: boolean;
  /** True when saved. */
  save: (keep: KeepSelection) => Promise<boolean>;
}

/** Changes when a wish ends, and updates every place that remembers it. */
export function useChangeKeep(slug: string, onSaved: (expiresAt: string) => void): ChangeKeep {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [gone, setGone] = useState(false);

  const save = async (keep: KeepSelection): Promise<boolean> => {
    const keepFor = toKeepFor(keep, Date.now());
    if (!keepFor) {
      setError(keepError(keep, Date.now()));
      return false;
    }
    setBusy(true);
    setError("");
    try {
      const { expiresAt } = await updateWishSettings(slug, getWishToken(slug), { keepFor });
      if (!expiresAt) throw new Error("API_ERROR");
      setWishExpiry(slug, expiresAt);
      // Answers still on their way were asked before the change.
      await queryClient.cancelQueries({ queryKey: ["my-wishes"] });
      await queryClient.cancelQueries({ queryKey: ["wish-stats", slug] });
      queryClient.setQueryData<OwnedWishSummary[]>(["my-wishes"], (list) =>
        list?.map((w) => (w.slug === slug ? { ...w, expiresAt } : w)),
      );
      queryClient.setQueryData<WishStats>(
        ["wish-stats", slug],
        (stats) => stats && { ...stats, expiresAt },
      );
      void queryClient.invalidateQueries({ queryKey: ["wish-stats", slug] });
      onSaved(expiresAt);
      return true;
    } catch (err) {
      setError(keepFailure(err));
      setGone(err instanceof Error && ["EXPIRED", "NOT_FOUND"].includes(err.message));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, gone, save };
}
