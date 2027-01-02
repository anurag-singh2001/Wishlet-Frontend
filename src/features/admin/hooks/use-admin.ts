"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteAdminWish,
  getAdminConfig,
  getAdminWishes,
  getReport,
  saveBranding,
  saveCatalog,
  setUserBlocked,
} from "../lib/admin-api";
import type { Reports } from "../report-types";
import type { WishFilter } from "../types";

export function useAdminConfig() {
  return useQuery({
    queryKey: ["admin", "config"],
    queryFn: getAdminConfig,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useReport<K extends keyof Reports>(kind: K, from: string, to: string) {
  return useQuery({
    queryKey: ["admin", "insights", kind, from, to],
    queryFn: () => getReport(kind, from, to),
    retry: 1,
    staleTime: 60_000,
  });
}

export function useAdminWishes(q: string, page: number, filter: WishFilter) {
  return useQuery({
    queryKey: ["admin", "wishes", q, page, filter],
    queryFn: () => getAdminWishes(q, page, filter),
    placeholderData: keepPreviousData,
  });
}

/** Saving branding or catalog refreshes both the admin copy and the public config. */
function useRefresh(): () => Promise<void> {
  const qc = useQueryClient();
  return async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["admin", "config"] }),
      qc.invalidateQueries({ queryKey: ["admin", "insights"] }),
      qc.invalidateQueries({ queryKey: ["site-config"] }),
    ]);
  };
}

export function useSaveBranding() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: saveBranding, onSuccess: refresh });
}

export function useSaveCatalog() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: saveCatalog, onSuccess: refresh });
}

export function useDeleteWish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminWish,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useBlockUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; blocked: boolean }) => setUserBlocked(v.id, v.blocked),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "wishes"] }),
  });
}
