import type { BuilderState, BuilderStep } from "../types";

export interface Form {
  state: BuilderState;
  /** The visitor has done something in this visit. What the builder fills in does not count. */
  touched: boolean;
}

export function editForm(form: Form, updates: Partial<BuilderState>, byVisitor: boolean): Form {
  return { state: { ...form.state, ...updates }, touched: form.touched || byVisitor };
}

interface SaveInput {
  touched: boolean;
  /** An earlier draft was brought back, so saving it again loses nothing. */
  restored: boolean;
  /** Something was already saved in this visit. */
  saved: boolean;
  now: { state: BuilderState; step: BuilderStep };
  opened: { state: BuilderState; step: BuilderStep };
}

/** Only something the visitor does may replace a draft, and only looking changes nothing. */
export function shouldSaveDraft({ touched, restored, saved, now, opened }: SaveInput): boolean {
  if (!touched && !restored) return false;
  return saved || now.state !== opened.state || now.step !== opened.step;
}

/**
 * A restored draft whose occasion the site no longer offers. `offered` is null until the real
 * site config is here. Anything changed in this visit keeps the form as it is.
 */
export function isWithdrawn(
  state: BuilderState,
  restoredState: BuilderState,
  offered: string[] | null,
): boolean {
  if (!offered || state !== restoredState || !state.occasion) return false;
  return !offered.includes(state.occasion);
}
