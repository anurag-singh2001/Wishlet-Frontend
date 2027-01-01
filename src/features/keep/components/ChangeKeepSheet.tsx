import React, { useCallback, useEffect, useState } from "react";
import { Button, Sheet, useToast } from "@/components/ui";
import { useNow } from "@/lib/expiry";
import { useChangeKeep } from "../hooks/use-change-keep";
import {
  formatEnd,
  isSooner,
  keepSentence,
  plannedEnd,
  type KeepChoice,
  type KeepSelection,
} from "../lib/keep-for";
import { KeepChips } from "./KeepChips";

interface ChangeKeepSheetProps {
  open: boolean;
  slug: string;
  /** When the wish ends now. */
  current: string;
  /** What the wish is known to carry, for the sentence. */
  added?: { photo?: boolean; voice?: boolean };
  onClose: () => void;
  onSaved: (expiresAt: string) => void;
  /** Closed after the server said the wish has ended or is gone. */
  onGone?: () => void;
}

type FormProps = Omit<ChangeKeepSheetProps, "open" | "onGone"> & {
  /** The server said the wish has ended or is gone. */
  onSaidGone: () => void;
};

function ChangeKeepForm({
  slug,
  current,
  added,
  onClose,
  onSaved,
  onSaidGone,
}: FormProps): React.ReactElement {
  const toast = useToast();
  const now = useNow();
  // Nothing is chosen at first, so one tap cannot shorten a wish by accident.
  const [keep, setKeep] = useState<{ choice: KeepChoice | null; date: string }>({
    choice: null,
    date: "",
  });
  const chosen: KeepSelection | null = keep.choice && { choice: keep.choice, date: keep.date };
  const { busy, error, gone, save } = useChangeKeep(slug, onSaved);
  const sooner = chosen !== null && now !== null && isSooner(chosen, current, now);
  const newEnd = chosen && now !== null ? plannedEnd(chosen, now) : null;

  useEffect(() => {
    if (gone) onSaidGone();
  }, [gone, onSaidGone]);

  const submit = async (): Promise<void> => {
    if (!chosen || !(await save(chosen))) return;
    toast("Saved");
    onClose();
  };

  return (
    <div className="flex flex-col gap-3 text-left">
      {!gone && (
        <>
          <p className="text-sm font-bold text-ink">
            Now opens until {formatEnd(new Date(current), "long")}.
          </p>
          <KeepChips value={keep} onChange={setKeep} now={now} />
          <div aria-live="polite" className="flex flex-col gap-2">
            {chosen && now !== null && (
              <p className="text-[13px] text-[#4B4766]">
                {keepSentence(chosen, now, added)} Counted from now.
              </p>
            )}
            {sooner && newEnd && (
              <p className="rounded-control bg-[#FFF1D6] p-3 text-[13px] font-bold text-[#8A4B00]">
                This is sooner than now: the link will stop on {formatEnd(newEnd, "long")}.
              </p>
            )}
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-[#B42318]">
          {error}
        </p>
      )}
      {!gone && (
        <Button fullWidth loading={busy} disabled={!chosen} onClick={() => void submit()}>
          Save
        </Button>
      )}
      <Button variant="secondary" fullWidth onClick={onClose}>
        {gone ? "Close" : "Cancel"}
      </Button>
    </div>
  );
}

export function ChangeKeepSheet({
  open,
  onGone,
  onClose,
  ...form
}: ChangeKeepSheetProps): React.ReactElement {
  const [saidGone, setSaidGone] = useState(false);
  const markGone = useCallback((): void => setSaidGone(true), []);

  // Close, Escape and the backdrop all come through here.
  const close = (): void => {
    onClose();
    if (!saidGone) return;
    setSaidGone(false);
    onGone?.();
  };

  return (
    <Sheet open={open} onClose={close} title="Keep this wish for">
      <ChangeKeepForm {...form} onClose={close} onSaidGone={markGone} />
    </Sheet>
  );
}
