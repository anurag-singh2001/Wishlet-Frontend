import { isBlank, parseDraft, serializeDraft, type Draft } from "./draft";

const KEY = "wishlet:draft";

export function readDraft(owner: string | null): Draft | null {
  try {
    return parseDraft(localStorage.getItem(KEY), Date.now(), owner);
  } catch {
    return null;
  }
}

export function writeDraft(draft: Draft): void {
  if (isBlank(draft.state)) return clearDraft();
  try {
    localStorage.setItem(KEY, serializeDraft(draft));
  } catch {
    // storage unavailable or full: there is just no draft
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage unavailable
  }
}
