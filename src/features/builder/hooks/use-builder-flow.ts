import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/use-auth";
import { useSiteConfig } from "@/features/site-config/hooks/use-site-config";
import { CUSTOM_OCCASION } from "@/features/templates/custom/theme";
import { clearDraft, readDraft } from "../lib/draft-storage";
import { editForm, isWithdrawn, type Form } from "../lib/form";
import { DEFAULT_TEMPLATES, templatesFor } from "../lib/occasions";
import { audienceFor, INITIAL_STATE, startBuilder, type Start } from "../lib/start";
import { readStepEntry } from "../lib/step-history";
import { validateDetails } from "../lib/validation";
import type { ApiTemplate, BuilderState, BuilderStep } from "../types";
import { useCustomWish } from "./use-custom-wish";
import { useDraft } from "./use-draft";
import { useGenerateWish } from "./use-generate-wish";
import { useMakerInsights } from "./use-maker-insights";
import { useStepHistory } from "./use-step-history";
import type { BuilderFlow, Created } from "./builder-flow-types";
import { useUploads } from "./use-uploads";

/** Everything the builder does; `BuilderShell` only draws it. */
export function useBuilderFlow(): BuilderFlow {
  const searchParams = useSearchParams();
  const occasionParam = searchParams.get("occasion") ?? "";
  // Bundled defaults render immediately; the API (which may be waking from sleep) refines them.
  const config = useSiteConfig();
  const templates: ApiTemplate[] = config.templates.length ? config.templates : DEFAULT_TEMPLATES;
  const offered = config.isFallback ? null : config.occasions.map((o) => o.id);
  const owner = useAuth().user?.id ?? null;

  // The builder renders in the browser only (behind `AuthGate`), so storage can be read here.
  const [start] = useState<Start>(() =>
    startBuilder({
      draft: readDraft(owner),
      link: { occasion: occasionParam, template: searchParams.get("template") },
      revisit: readStepEntry(window.history.state) !== null,
      occasions: config.occasions,
      offered,
      designsFor: (occasion) => templatesFor(templates, occasion),
    }),
  );
  const [form, setForm] = useState<Form>({ state: start.state, touched: false });
  const { state, touched } = form;
  const [restored, setRestored] = useState(start.restored);
  const [attempted, setAttempted] = useState(false);
  const [stepError, setStepError] = useState("");
  const [created, setCreated] = useState<Created | null>(null);

  const update = useCallback((updates: Partial<BuilderState>): void => {
    setForm((prev) => editForm(prev, updates, true));
  }, []);

  const maker = useMakerInsights(state);
  const history = useStepHistory({
    initialStep: start.step,
    state,
    onLeaveDetails: maker.detailsBack,
  });
  const { step, restart } = history;
  const { designRestored } = maker;
  useEffect(() => {
    if (restored && step === 3) designRestored();
  }, [restored, step, designRestored]);
  const uploads = useUploads(update, state.voice, step === 3 && !created);
  useDraft({ state, step, owner, link: occasionParam, touched, restored, enabled: !created });

  // A message belongs to the step it was shown on.
  const [errorStep, setErrorStep] = useState(step);
  if (errorStep !== step) {
    setErrorStep(step);
    setStepError("");
  }

  const generation = useGenerateWish((result) => {
    history.finish();
    setRestored(false);
    setCreated(result);
  });

  /** Empties the form and goes to step 1. The stored draft is not touched. */
  const startOver = (): void => {
    uploads.reset();
    restart();
    setForm({ state: INITIAL_STATE, touched: false });
    setRestored(false);
    setAttempted(false);
    setStepError("");
    setCreated(null);
    maker.reset();
  };

  // The real config can arrive after the draft is on screen, without the draft's occasion.
  const withdrawn = restored && isWithdrawn(state, start.state, offered);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (withdrawn) startOver();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, when it turns true
  }, [withdrawn]);

  const chooseOccasion = (occasion: string, byVisitor: boolean): void => {
    const first = templatesFor(templates, occasion)[0];
    // Changing occasion always resets the design to that occasion's first template.
    const kind = config.occasions.find((o) => o.id === occasion)?.kind;
    // Festivals are usually sent to many people; core occasions keep what the user already chose.
    const updates: Partial<BuilderState> = {
      occasion,
      templateId: first?.id ?? "",
      ...(kind === "festival" && state.audience !== "group" ? audienceFor(kind) : {}),
    };
    setForm((prev) => editForm(prev, updates, byVisitor));
    setStepError("");
  };

  const custom = useCustomWish({
    state,
    update,
    onSelect: (occasion) => chooseOccasion(occasion, false),
    // `/build?occasion=custom` opens the card in step 1: it still needs a name.
    requested:
      occasionParam === CUSTOM_OCCASION && config.occasions.some((o) => o.id === CUSTOM_OCCASION),
  });

  const advance = (to: BuilderStep): void => {
    setForm((prev) => editForm(prev, {}, true));
    history.advance(to);
  };

  const goNext = (): void => {
    setStepError("");
    if (step === 1) {
      if (!state.occasion) return setStepError("Pick an occasion to continue");
      if (!custom.check("occasionName")) return;
      return advance(2);
    }
    if (step === 2) {
      if (!state.templateId) return setStepError("Pick a design to continue");
      if (!custom.check("title")) return;
      maker.designChosen();
      return advance(3);
    }
    setAttempted(true);
    if (Object.keys(validateDetails(state)).length > 0) return;
    maker.wordsDone();
    generation.generate(state);
  };

  return {
    state,
    step,
    templates,
    custom,
    maker,
    uploads,
    created,
    restored,
    errors: attempted ? validateDetails(state) : {},
    error: stepError || generation.error,
    isPending: generation.isPending,
    update,
    selectOccasion: (occasion) => chooseOccasion(occasion, true),
    goNext,
    back: history.back,
    /** "Create another", a deleted wish, or "Start again". */
    reset: () => {
      clearDraft();
      startOver();
    },
  };
}
