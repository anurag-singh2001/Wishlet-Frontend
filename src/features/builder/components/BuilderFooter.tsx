import React from "react";
import { Button } from "@/components/ui";
import { SceneCap } from "@/features/festivals/components/SceneCap";

interface BuilderFooterProps {
  label: string;
  error: string;
  loading: boolean;
  disabled: boolean;
  onNext: () => void;
  /** Present when an earlier draft was brought back. */
  onStartAgain?: () => void;
  startAgainLabel?: string;
  /** Less padding, to leave room for the tweaks panel. */
  compact?: boolean;
}

export function BuilderFooter({
  label,
  error,
  loading,
  disabled,
  onNext,
  onStartAgain,
  startAgainLabel = "Start again",
  compact = false,
}: BuilderFooterProps): React.ReactElement {
  return (
    <footer
      className={`safe-bottom border-t border-hairline bg-surface px-5 ${
        compact ? "pt-2" : "pt-4"
      } ${onStartAgain ? (compact ? "pb-1" : "pb-2") : compact ? "pb-3" : "pb-6"}`}
    >
      {error && (
        <p role="alert" className="mb-2 text-center text-[13px] font-medium text-danger">
          {error}
        </p>
      )}
      <div className="relative">
        <SceneCap variant={2} />
        <Button size="lg" fullWidth loading={loading} disabled={disabled} onClick={onNext}>
          {label}
        </Button>
      </div>
      {onStartAgain && (
        <button
          type="button"
          onClick={onStartAgain}
          disabled={loading || disabled}
          className="mx-auto flex min-h-11 items-center px-3 text-sm font-bold text-brand underline focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50"
        >
          {startAgainLabel}
        </button>
      )}
    </footer>
  );
}
