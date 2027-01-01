import React from "react";
import { useNow } from "@/lib/expiry";
import { keepSentence, type KeepSelection } from "../lib/keep-for";
import { KeepChips } from "./KeepChips";

interface KeepForFieldProps {
  value: KeepSelection;
  onChange: (value: KeepSelection) => void;
  error?: string;
  hasPhoto: boolean;
  hasVoice: boolean;
}

/** The chips of step 3, with exactly when the wish will end. */
export function KeepForField({
  value,
  onChange,
  error,
  hasPhoto,
  hasVoice,
}: KeepForFieldProps): React.ReactElement {
  const now = useNow();
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-surface p-3">
      <KeepChips value={value} onChange={onChange} now={now} />
      {now !== null && (
        <p aria-live="polite" className="text-[13px] text-[#4B4766]">
          {keepSentence(value, now, { photo: hasPhoto, voice: hasVoice })}
        </p>
      )}
      {error && (
        <p role="alert" className="text-[13px] font-medium text-[#B42318]">
          {error}
        </p>
      )}
    </div>
  );
}
