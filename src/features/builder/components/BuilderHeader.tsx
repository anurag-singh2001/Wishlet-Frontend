import React from "react";
import Link from "next/link";
import { ArrowLeft, X } from "lucide-react";
import { useFestivalScene } from "@/features/festivals/components/FestivalProvider";
import type { BuilderStep } from "../types";

interface BuilderHeaderProps {
  step: BuilderStep;
  onBack: () => void;
  onPreview: () => void;
}

const ICON_BTN =
  "flex h-11 w-11 items-center justify-center rounded-full text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const FILL = {
  snow: "border border-brand bg-[repeating-linear-gradient(120deg,var(--color-brand)_0_9px,#fff_9px_15px)]",
  fireworks: "bg-[linear-gradient(90deg,var(--color-brand)_30%,#F2C75C)]",
} as const;

/** Lit end of the New Year progress bar, which burns along like a sparkler. */
function FuseSpark(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="-14 -14 28 28"
      className="absolute -right-2 top-1/2 h-7 w-7 -translate-y-1/2"
    >
      <path
        d="M0 -13V13M-13 0H13M-9 -9L9 9M9 -9L-9 9"
        stroke="#E0A62E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle r="5" fill="#fff" stroke="#E0A62E" strokeWidth="2" />
    </svg>
  );
}

export function BuilderHeader({ step, onBack, onPreview }: BuilderHeaderProps): React.ReactElement {
  const effect = useFestivalScene()?.effect;
  return (
    <header className="safe-top border-b border-hairline bg-ground px-5 pb-3 pt-3">
      <div className="flex items-center justify-between">
        {step === 1 ? (
          <Link href="/" aria-label="Close" className={ICON_BTN}>
            <X size={22} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" aria-label="Back" onClick={onBack} className={ICON_BTN}>
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
        )}
        <span className="text-sm font-bold text-[#4B4766]">Step {step} of 3</span>
        {step === 3 ? (
          <button
            type="button"
            onClick={onPreview}
            className="h-11 rounded-control px-3 text-[15px] font-bold text-brand focus-visible:outline-2 focus-visible:outline-brand lg:invisible"
          >
            Preview
          </button>
        ) : (
          <span className="w-11" aria-hidden="true" />
        )}
      </div>
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={step}
        className={`mt-3 rounded-full bg-hairline ${effect ? "h-2.5" : "h-1.5"}`}
      >
        <div
          className={`relative h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${
            effect ? FILL[effect] : "bg-brand"
          }`}
          style={{ width: `${(step / 3) * 100}%` }}
        >
          {effect === "fireworks" && <FuseSpark />}
        </div>
      </div>
    </header>
  );
}
