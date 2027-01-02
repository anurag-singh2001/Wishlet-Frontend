import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAdminWishes } from "../../hooks/use-admin";
import { pageCount, parseFilter, parsePage, wishesPath } from "../../lib/wish-query";
import type { WishFilter } from "../../types";

// Kept for this tab only, never in the address.
const SEARCH_KEY = "wishlet:admin-search";

function storedSearch(): string {
  try {
    return sessionStorage.getItem(SEARCH_KEY) ?? "";
  } catch {
    return "";
  }
}

function storeSearch(value: string): void {
  try {
    sessionStorage.setItem(SEARCH_KEY, value);
  } catch {
    // Storage is blocked; the search is then kept only while the page is open.
  }
}

/** Search, filter and page of the wish list, restored when the page is opened again. */
export function useWishQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const filter = parseFilter(params.get("filter"));
  const page = parsePage(params.get("page"));
  const search = params.toString();
  const [input, setInput] = useState(storedSearch);
  const [q, setQ] = useState(() => storedSearch().trim());
  const result = useAdminWishes(q, page, filter);
  const { data, isPlaceholderData } = result;
  const pages = data ? pageCount(data.total) : 1;

  const go = (nextFilter: WishFilter, nextPage: number): void =>
    router.replace(wishesPath(pathname, search, nextFilter, nextPage), { scroll: false });

  useEffect(() => {
    storeSearch(input);
    if (input.trim() === q) return;
    const t = setTimeout(() => {
      setQ(input.trim());
      router.replace(wishesPath(pathname, search, filter, 1), { scroll: false });
    }, 350);
    return () => clearTimeout(t);
  }, [input, q, filter, pathname, search, router]);

  // A page that no longer exists, for example after deleting its only wish.
  const beyond = Boolean(data) && !isPlaceholderData && page > pages;
  useEffect(() => {
    if (beyond) router.replace(wishesPath(pathname, search, filter, pages), { scroll: false });
  }, [beyond, pages, filter, pathname, search, router]);

  return {
    ...result,
    input,
    setInput,
    filter,
    page: Math.min(page, Math.max(pages, isPlaceholderData ? page : 1)),
    pages: Math.max(pages, isPlaceholderData ? page : 1),
    setFilter: (next: WishFilter): void => go(next, 1),
    setPage: (next: number): void => go(filter, next),
  };
}
