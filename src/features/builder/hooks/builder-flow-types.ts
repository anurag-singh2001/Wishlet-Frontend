import type { DetailErrors } from "../lib/validation";
import type { ApiTemplate, BuilderState, BuilderStep } from "../types";
import type { useCustomWish } from "./use-custom-wish";
import type { useMakerInsights } from "./use-maker-insights";
import type { Uploads } from "./use-uploads";

export interface Created {
  url: string;
  slug: string;
  expiresAt?: string;
}

export interface BuilderFlow {
  state: BuilderState;
  step: BuilderStep;
  templates: ApiTemplate[];
  custom: ReturnType<typeof useCustomWish>;
  maker: ReturnType<typeof useMakerInsights>;
  uploads: Uploads;
  created: Created | null;
  /** An earlier draft is on screen. */
  restored: boolean;
  errors: DetailErrors;
  error: string;
  isPending: boolean;
  update: (updates: Partial<BuilderState>) => void;
  selectOccasion: (occasion: string) => void;
  goNext: () => void;
  back: () => void;
  reset: () => void;
}
