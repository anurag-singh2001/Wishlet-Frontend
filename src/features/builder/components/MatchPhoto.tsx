"use client";
import React, { useEffect, useRef, useState } from "react";
import type { CustomTheme } from "@/features/templates/custom/theme";
import { matchedTheme } from "../lib/match-photo";
import { readPhotoColour } from "../lib/read-photo-colour";

interface MatchPhotoProps {
  /** The file chosen on this visit; a restored draft has only the uploaded copy. */
  file: Blob | null;
  theme: CustomTheme;
  onTheme: (theme: CustomTheme) => void;
}

const MATCHED = "The card colour now matches your photo.";
const UNREADABLE = "We could not read the colours of this photo. Try a JPEG or PNG picture.";

/** "Match my photo", beside the photo. The picture is read here and nothing about it is sent. */
export function MatchPhoto({ file, theme, onTheme }: MatchPhotoProps): React.ReactElement {
  // The note belongs to one photo.
  const [noted, setNoted] = useState<{ file: Blob; text: string } | null>(null);
  /** Read after the picture is: the theme or the photo may have changed meanwhile. */
  const latest = useRef({ file, theme });
  useEffect(() => {
    latest.current = { file, theme };
  });
  useEffect(
    () => () => {
      latest.current = { ...latest.current, file: null };
    },
    [],
  );
  if (!file) {
    return (
      <p className="text-[13px] text-muted">
        To match the card to this photo, remove it and choose it again.
      </p>
    );
  }
  const match = async (): Promise<void> => {
    try {
      const colour = await readPhotoColour(file);
      const next = matchedTheme(file, colour, latest.current);
      if (!next) return;
      onTheme(next);
      setNoted({ file, text: MATCHED });
    } catch {
      setNoted({ file, text: UNREADABLE });
    }
  };
  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => void match()}
        className="min-h-11 rounded-full bg-brand-soft px-4 text-sm font-bold text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Match my photo
      </button>
      <p role="status" className="text-[13px] text-muted">
        {noted?.file === file && noted.text}
      </p>
    </div>
  );
}
