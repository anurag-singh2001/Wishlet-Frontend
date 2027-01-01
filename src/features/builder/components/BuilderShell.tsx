"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Button, Sheet, Skeleton } from "@/components/ui";
import { trackCreateWishStarted } from "@/lib/analytics";
import { AnnouncementBanner } from "@/features/site-config/components/AnnouncementBanner";
import { useBuilderFlow } from "../hooks/use-builder-flow";
import type { BuilderStep } from "../types";
import { BuilderFooter } from "./BuilderFooter";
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

const NEXT_LABEL: Record<BuilderStep, string> = {
  1: "Next: choose a design",
  2: "Next: add your words",
  3: "Create my wish",
};

export function BuilderShell(): React.ReactElement {
  const flow = useBuilderFlow();
  const { state, step, custom, maker, created, update, reset } = flow;
  const [previewOpen, setPreviewOpen] = useState(false);
  const customStep = custom.active && step === 2;
  // Only the last step waits: its button is the one that creates the wish.
  const uploading = step === 3 && flow.uploads.busy;

  // Back closes the preview along with leaving its step.
  const [previewStep, setPreviewStep] = useState(step);
  if (previewStep !== step) {
    setPreviewStep(step);
    setPreviewOpen(false);
  }

  useEffect(() => {
    trackCreateWishStarted();
  }, []);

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
        <BuilderHeader step={step} onBack={flow.back} onPreview={() => setPreviewOpen(true)} />
        <main
          className={
            customStep ? "flex min-h-0 flex-1 flex-col" : "flex-1 overflow-y-auto px-5 py-6"
          }
        >
          {step === 1 ? (
            <StepOccasion
              value={state.occasion}
              templates={flow.templates}
              onSelect={flow.selectOccasion}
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
              templates={flow.templates}
              onSelect={(templateId) => update({ templateId })}
            />
          ) : (
            <div onInput={maker.typed}>
              <StepDetails
                state={state}
                errors={flow.errors}
                update={update}
                uploads={flow.uploads}
              />
            </div>
          )}
        </main>
        <BuilderFooter
          label={
            uploading
              ? "Uploading..."
              : step === 1 && custom.active
                ? "Next: design your wish"
                : NEXT_LABEL[step]
          }
          error={flow.error}
          loading={flow.isPending}
          disabled={uploading}
          onNext={flow.goNext}
          onStartAgain={flow.restored ? reset : undefined}
        />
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
