"use client";

import React, { useState } from "react";
import { Button, Field, Input, useToast } from "@/components/ui";
import { publicUrl } from "@/lib/public-url";
import { trackedPath } from "../../lib/tracked-link";

/** Builds a link whose visits show up under "Your posts and links". Nothing is saved. */
export function LinkMaker({ idPrefix }: { idPrefix: string }): React.ReactElement {
  const [name, setName] = useState("");
  const [place, setPlace] = useState("Instagram");
  const [failed, setFailed] = useState(false);
  const toast = useToast();
  const path = trackedPath(name, place);
  const url = path ? publicUrl(path) : "";

  const copy = async (): Promise<void> => {
    setFailed(false);
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch {
      setFailed(true);
    }
  };

  const typed = name.trim() !== "";
  return (
    <div className="flex flex-col gap-3">
      <Field id={`${idPrefix}-name`} label="Name of the post">
        <Input
          id={`${idPrefix}-name`}
          className="text-base"
          placeholder="Lohri reel"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <Field id={`${idPrefix}-place`} label="Where you will share it">
        <Input
          id={`${idPrefix}-place`}
          className="text-base"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        />
      </Field>
      {url ? (
        <p className="select-all break-all rounded-control bg-brand-soft p-3.5 text-sm text-ink">
          {url}
        </p>
      ) : (
        <p role="status" className="text-sm text-muted">
          {typed
            ? "Use English letters or numbers in both boxes, so the link can be counted."
            : "Type a name to see the link."}
        </p>
      )}
      <Button fullWidth disabled={!url} onClick={() => void copy()}>
        Copy link
      </Button>
      {failed && (
        <p role="alert" className="text-[13px] font-medium text-danger">
          Couldn&apos;t copy. Press and hold the link above to select and copy it.
        </p>
      )}
    </div>
  );
}
