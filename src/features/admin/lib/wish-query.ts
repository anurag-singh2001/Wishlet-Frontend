import type { WishFilter } from "../types";

export const WISHES_PER_PAGE = 20;

export function parseFilter(value: string | null): WishFilter {
  return value === "today" || value === "unopened" || value === "blocked" ? value : "all";
}

export function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / WISHES_PER_PAGE));
}

/**
 * The wish list's address. Only the filter and page are written: the search text can be an
 * email address, which must not appear in a URL.
 */
export function wishesPath(
  pathname: string,
  search: string,
  filter: WishFilter,
  page: number,
): string {
  const params = new URLSearchParams(search);
  params.delete("q");
  if (filter === "all") params.delete("filter");
  else params.set("filter", filter);
  if (page === 1) params.delete("page");
  else params.set("page", String(page));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
