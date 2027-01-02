"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { indiaDate } from "../lib/dates";
import {
  adminHref,
  liveFestival,
  parseRange,
  resolveRange,
  type FestivalSpan,
  type Range,
  type RangeKey,
} from "../lib/range";
import { useAdminConfig } from "./use-admin";

export interface RangeState {
  range: Range;
  today: string;
  /** The live festival, when its dates can be used as a range. */
  festival: FestivalSpan | null;
  href: (path: string) => string;
  setRange: (key: RangeKey) => void;
}

/** The range in the address. Use under the admin shell, where the catalog is loaded. */
export function useRange(): RangeState {
  const router = useRouter();
  const pathname = usePathname();
  const asked = parseRange(useSearchParams().get("range"));
  const { data } = useAdminConfig();
  const today = indiaDate(new Date());
  const festival = liveFestival(data?.catalog.occasions ?? [], today);
  const range = resolveRange(asked, festival, today);
  const href = useCallback((path: string) => adminHref(path, range.key), [range.key]);
  // Replace, so Back moves between admin pages and not between ranges.
  const setRange = (key: RangeKey): void =>
    router.replace(adminHref(pathname, key), { scroll: false });
  return { range, today, festival, href, setRange };
}
