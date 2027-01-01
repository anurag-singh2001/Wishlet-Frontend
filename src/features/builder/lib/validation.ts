import { DEFAULT_KEEP, keepError } from "@/features/keep/lib/keep-for";
import type { BuilderState } from "../types";

export const MESSAGE_MAX = 500;

export interface DetailErrors {
  recipientName?: string;
  message?: string;
  senderName?: string;
  keep?: string;
}

export function validateDetails(state: BuilderState): DetailErrors {
  const errors: DetailErrors = {};
  const keep = keepError(state.keep ?? DEFAULT_KEEP, Date.now());
  if (keep) errors.keep = keep;
  if (!state.recipientName.trim()) {
    errors.recipientName =
      state.audience === "group"
        ? "Add a group name, like Everyone or Friends & Family"
        : "Add who this wish is for";
  }
  if (!state.message.trim()) errors.message = "Write a short message for them";
  else if (state.message.length > MESSAGE_MAX) {
    errors.message = `Keep your message under ${MESSAGE_MAX} characters`;
  }
  if (!state.senderName.trim()) errors.senderName = "Add your name so they know who it's from";
  return errors;
}
