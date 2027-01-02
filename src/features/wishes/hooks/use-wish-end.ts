import { useEffect } from "react";
import { setWishExpiry } from "@/lib/wish-tokens";
import { resolveEnd, type WishEnd } from "../lib/expiry-source";
import type { ListedWish } from "../types";

/** When a listed wish ends, writing the server's date back to this device. */
export function useWishEnd(wish: ListedWish, stats?: { expiresAt?: string | null }): WishEnd {
  const end = resolveEnd({ saved: wish.expiresAt, summary: wish.summary, stats });
  const { confirmed, expiresAt } = end;
  useEffect(() => {
    if (confirmed && expiresAt) setWishExpiry(wish.slug, expiresAt);
  }, [wish.slug, confirmed, expiresAt]);
  return end;
}
