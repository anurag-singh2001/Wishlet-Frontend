"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Button, Sheet, Skeleton } from "@/components/ui";
import { trackCreateWishStarted } from "@/lib/analytics";
import { AnnouncementBanner } from "@/features/site-config/components/AnnouncementBanner";
import { SceneCap } from "@/features/festivals/components/SceneCap";
import { useSiteConfig } from "@/features/site-config/hooks/use-site-config";
import { CUSTOM_OCCASION } from "@/features/templates/custom/theme";
import { useCustomWish } from "../hooks/use-custom-wish";
import { useGenerateWish } from "../hooks/use-generate-wish";
import { useMakerInsights } from "../hooks/use-maker-insights";
import { DEFAULT_GROUP_LABEL } from "./AudienceField";
import { DEFAULT_TEMPLATES, templatesFor } from "../lib/occasions";
import { validateDetails } from "../lib/validation";
import type { ApiTemplate, BuilderState, BuilderStep } from "../types";
import { BuilderHeader } from "./BuilderHeader";
import { LivePreview } from "./LivePreview";
import { StepDesign } from "./StepDesign";
import { StepDetails } from "./StepDetails";
import { StepOccasion } from "./StepOccasion";
import { SuccessScreen } from "./SuccessScreen";

// Loaded on demand: it brings the four card fonts, which other occasions do not need here.
const StepCustomise = dynamic(() => import("./StepCustomise").then((m) => m.StepCustomise), {
  loading: () => <Skeleton className="m-5 h-96" />,
});

const INITIAL_STATE: BuilderState = {
  occasion: "",
  templateId: "",
  recipientName: "",
  senderName: "",
  message: "",
  photos: [],
  reactionsEnabled: true,
};

const NEXT_LABEL: Record<BuilderStep, string> = {
  1: "Next: choose a design",
  2: "Next: add your words",
  3: "Create my wish",
};

/** Festival wishes default to "Many people"; core occasions leave the mode untouched. */
function audienceFor(kind: "core" | "festival" | undefined): Partial<BuilderState> {
  return kind === "festival" ? { audience: "group", recipientName: DEFAULT_GROUP_LABEL } : {};
}

export function BuilderShell(): React.ReactElement {
  const searchParams = useSearchParams();
  const occasionParam = searchParams.get("occasion") ?? "";
  // Bundled defaults render immediately; the API (which may be waking from sleep) refines them.
  const config = useSiteConfig();
  const templates: ApiTemplate[] = config.templates.length ? config.templates : DEFAULT_TEMPLATES;
  const deepLinked =
    occasionParam !== CUSTOM_OCCASION && config.occasions.some((o) => o.id === occasionParam);

  const [step, setStep] = useState<BuilderStep>(deepLinked ? 2 : 1);
  const [state, setState] = useState<BuilderState>(() => {
    if (!deepLinked) return INITIAL_STATE;
    const wanted = searchParams.get("template");
    const options = templatesFor(templates, occasionParam);
    const chosen = options.find((t) => t.id === wanted) ?? options[0];
    return {
      ...INITIAL_STATE,
      ...audienceFor(config.occasions.find((o) => o.id === occasionParam)?.kind),
      occasion: occasionParam,
      templateId: chosen?.id ?? "",
    };
  });
  const [attempted, setAttempted] = useState(false);
  const [stepError, setStepError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [created, setCreated] = useState<{
    url: string;
    slug: string;
    expiresAt?: string;
  } | null>(null);

  useEffect(() => {
    trackCreateWishStarted();
  }, []);

  const { generate, isPending, error: generationError } = useGenerateWish(setCreated);

  const maker = useMakerInsights(state, step === 3 && !created);

  const update = useCallback((updates: Partial<BuilderState>): void => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const selectOccasion = (occasion: string): void => {
    const first = templatesFor(templates, occasion)[0];
    // Changing occasion always resets the design to that occasion's first template.
    const kind = config.occasions.find((o) => o.id === occasion)?.kind;
    // Festivals are usually sent to many people; core occasions keep what the user already chose.
    update({
      occasion,
      templateId: first?.id ?? "",
      ...(kind === "festival" && state.audience !== "group" ? audienceFor(kind) : {}),
    });
    setStepError("");
  };

  const custom = useCustomWish({
    state,
    update,
    onSelect: selectOccasion,
    // `/build?occasion=custom` opens the card in step 1: it still needs a name.
    requested:
      occasionParam === CUSTOM_OCCASION && config.occasions.some((o) => o.id === CUSTOM_OCCASION),
  });
  const customStep = custom.active && step === 2;

  const errors = attempted ? validateDetails(state) : {};

  const goNext = (): void => {
    setStepError("");
    if (step === 1) {
      if (!state.occasion) return setStepError("Pick an occasion to continue");
      if (!custom.check("occasionName")) return;
      return setStep(2);
    }
    if (step === 2) {
      if (!state.templateId) return setStepError("Pick a design to continue");
      if (!custom.check("title")) return;
      maker.designChosen();
      return setStep(3);
    }
    setAttempted(true);
    if (Object.keys(validateDetails(state)).length > 0) return;
    maker.wordsDone();
    generate(state);
  };

  const reset = (): void => {
    setState(INITIAL_STATE);
    setStep(1);
    setAttempted(false);
    setCreated(null);
    maker.reset();
  };

  if (created) {
    return (
      <SuccessScreen
        url={created.url}
        slug={created.slug}
        expiresAt={created.expiresAt}
        state={state}
        onReset={reset}
        onDeleted={reset}
      />
    );
  }

  return (
    <div className="mx-auto flex h-dvh max-w-[1200px] bg-ground">
      <div className="flex h-full w-full flex-col lg:max-w-[560px] lg:border-r lg:border-hairline">
        <AnnouncementBanner />
        <BuilderHeader
          step={step}
          onBack={() => {
            if (step === 3) maker.detailsBack();
            setStep((s) => (s > 1 ? ((s - 1) as BuilderStep) : s));
          }}
          onPreview={() => setPreviewOpen(true)}
        />
        <main
          className={
            customStep ? "flex min-h-0 flex-1 flex-col" : "flex-1 overflow-y-auto px-5 py-6"
          }
        >
          {step === 1 ? (
            <StepOccasion
              value={state.occasion}
              templates={templates}
              onSelect={selectOccasion}
              customTheme={custom.theme}
              customError={custom.errors.occasionName}
              onCustomTheme={custom.setTheme}
            />
          ) : customStep ? (
            <StepCustomise
              state={state}
              theme={custom.theme}
              error={custom.errors.title}
              onTheme={custom.setTheme}
              playId={custom.playId}
              onPlay={custom.playOpening}
            />
          ) : step === 2 ? (
            <StepDesign
              occasion={state.occasion}
              templateId={state.templateId}
              recipientName={state.recipientName}
              templates={templates}
              onSelect={(templateId) => update({ templateId })}
            />
          ) : (
            <div onInput={maker.typed}>
              <StepDetails
                state={state}
                errors={errors}
                update={update}
                onUploadingChange={setUploading}
              />
            </div>
          )}
        </main>
        <footer className="safe-bottom border-t border-hairline bg-surface px-5 pb-6 pt-4">
          {(stepError || generationError) && (
            <p role="alert" className="mb-2 text-center text-[13px] font-medium text-danger">
              {stepError || generationError}
            </p>
          )}
          <div className="relative">
            <SceneCap variant={2} />
            <Button size="lg" fullWidth loading={isPending} disabled={uploading} onClick={goNext}>
              {uploading
                ? "Uploading..."
                : step === 1 && custom.active
                  ? "Next: design your wish"
                  : NEXT_LABEL[step]}
            </Button>
          </div>
        </footer>
      </div>

      <aside className="hidden flex-1 items-center justify-center bg-brand-soft p-8 lg:flex">
        <LivePreview state={state} playId={custom.playId} />
      </aside>

      <Sheet open={previewOpen} onClose={() => setPreviewOpen(false)} title="Preview">
        <div className="h-[70dvh]">
          <LivePreview state={state} fill />
        </div>
        <div className="mt-3">
          <Button variant="secondary" fullWidth onClick={() => setPreviewOpen(false)}>
            Close preview
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
