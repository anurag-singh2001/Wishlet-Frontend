import { useState } from "react";
import { useSaveCatalog } from "../../hooks/use-admin";
import { catalogChanged, toCatalogUpdate } from "../../lib/dirty";
import type { CatalogOccasion } from "../../types";
import type { NoticeState } from "../Notice";

interface CatalogDraft {
  draft: CatalogOccasion[];
  notice: NoticeState | null;
  saving: boolean;
  dirty: boolean;
  patch: (id: string, change: Partial<CatalogOccasion>) => void;
  save: () => void;
}

/** Edits to the whole catalog, saved together. */
export function useCatalogDraft(initial: CatalogOccasion[]): CatalogDraft {
  const [draft, setDraft] = useState<CatalogOccasion[]>(initial);
  const [saved, setSaved] = useState<CatalogOccasion[]>(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const mutation = useSaveCatalog();

  const patch = (id: string, change: Partial<CatalogOccasion>): void =>
    setDraft((d) => d.map((o) => (o.id === id ? { ...o, ...change } : o)));

  const save = (): void => {
    setNotice(null);
    mutation.mutate(toCatalogUpdate(draft), {
      onSuccess: (catalog) => {
        setDraft(catalog.occasions);
        setSaved(catalog.occasions);
        setNotice({ tone: "success", text: "Saved. The site follows these settings." });
      },
      onError: (e) => setNotice({ tone: "error", text: e.message }),
    });
  };

  const dirty = catalogChanged(draft, saved);
  return { draft, notice, saving: mutation.isPending, dirty, patch, save };
}
