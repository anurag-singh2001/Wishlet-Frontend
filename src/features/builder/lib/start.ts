import { CUSTOM_OCCASION } from "@/features/templates/custom/theme";
import { DEFAULT_GROUP_LABEL } from "./group-label";
import type { Draft } from "./draft";
import { reachableStep } from "./step-history";
import type { BuilderState, BuilderStep } from "../types";

export const INITIAL_STATE: BuilderState = {
  occasion: "",
  templateId: "",
  recipientName: "",
  senderName: "",
  message: "",
  photos: [],
  reactionsEnabled: true,
};

/** Festival wishes default to "Many people"; core occasions leave the mode untouched. */
export function audienceFor(kind: "core" | "festival" | undefined): Partial<BuilderState> {
  return kind === "festival" ? { audience: "group", recipientName: DEFAULT_GROUP_LABEL } : {};
}

interface StartInput {
  draft: Draft | null;
  /** The `?occasion=` and `?template=` of the address. */
  link: { occasion: string; template: string | null };
  /** True on a history entry the builder has already used (refresh, Back). */
  revisit: boolean;
  occasions: { id: string; kind?: "core" | "festival" }[];
  /** Occasion ids the site offers; null until the real site config is here. */
  offered: string[] | null;
  designsFor: (occasion: string) => { id: string }[];
}

export interface Start {
  step: BuilderStep;
  state: BuilderState;
  restored: boolean;
}

/** What the builder opens with: the draft, what the link asks for, or nothing. */
export function startBuilder(input: StartInput): Start {
  const { link, revisit, occasions, offered, designsFor } = input;
  // The stored draft is left alone; it is just not brought back.
  const draft =
    offered && input.draft?.state.occasion && !offered.includes(input.draft.state.occasion)
      ? null
      : input.draft;
  // A link for another occasion starts fresh. A refresh keeps what was typed under that link,
  // even if another occasion was picked since.
  const fits =
    draft &&
    (!link.occasion ||
      draft.state.occasion === link.occasion ||
      (revisit && draft.link === link.occasion));
  if (draft && fits) {
    const designs = designsFor(draft.state.occasion);
    const has = (id: string | null): boolean => designs.some((d) => d.id === id);
    const asked = !revisit && link.occasion ? link.template : null;
    const templateId =
      asked && has(asked) ? asked : has(draft.state.templateId) ? draft.state.templateId : "";
    const state = { ...draft.state, templateId };
    return { step: reachableStep(draft.step, state), state, restored: true };
  }
  const occasion = occasions.find((o) => o.id === link.occasion);
  // "Make your own" needs a name first, so it opens at step 1.
  if (!occasion || occasion.id === CUSTOM_OCCASION) {
    return { step: 1, state: INITIAL_STATE, restored: false };
  }
  const designs = designsFor(occasion.id);
  const chosen = designs.find((d) => d.id === link.template) ?? designs[0];
  const state = {
    ...INITIAL_STATE,
    ...audienceFor(occasion.kind),
    occasion: occasion.id,
    templateId: chosen?.id ?? "",
  };
  return { step: 2, state, restored: false };
}
