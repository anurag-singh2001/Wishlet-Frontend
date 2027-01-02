"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Button, Sheet } from "@/components/ui";

interface Unsaved {
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
  /** Runs `leave` only after the user agrees to lose the edits. */
  ask: (leave: () => void) => void;
}

const UnsavedContext = createContext<Unsaved>({
  dirty: false,
  setDirty: () => undefined,
  ask: (leave) => leave(),
});

export const useUnsaved = (): Unsaved => useContext(UnsavedContext);

/** A form reports here whether it holds edits that are not saved. */
export function useUnsavedEdits(dirty: boolean): void {
  const { setDirty } = useUnsaved();
  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);
}

export function UnsavedProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState<(() => void) | null>(null);
  const ask = useCallback((leave: () => void) => setPending(() => leave), []);
  const stay = (): void => setPending(null);

  useEffect(() => {
    if (!dirty) return;
    // A tab close or reload on the web.
    const beforeUnload = (e: BeforeUnloadEvent): void => e.preventDefault();
    // The Android Back button (see NativeBackButton). Pressed again, it means "stay".
    const back = (e: Event): void => {
      e.preventDefault();
      const { detail } = e as CustomEvent<() => void>;
      setPending((open) => (open ? null : detail));
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("wishlet:back", back);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("wishlet:back", back);
    };
  }, [dirty]);

  return (
    <UnsavedContext.Provider value={{ dirty, setDirty, ask }}>
      {children}
      <Sheet open={pending !== null} onClose={stay} title="Leave without saving?">
        <p className="mb-4 text-[15px] text-muted">Your changes are not saved yet.</p>
        <div className="flex flex-col gap-2">
          <Button fullWidth onClick={stay} data-autofocus>
            Stay
          </Button>
          <Button
            variant="danger"
            fullWidth
            onClick={() => {
              setPending(null);
              setDirty(false);
              pending?.();
            }}
          >
            Leave without saving
          </Button>
        </div>
      </Sheet>
    </UnsavedContext.Provider>
  );
}
