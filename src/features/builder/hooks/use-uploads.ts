import { useEffect } from "react";
import type { BuilderState, VoiceClip } from "../types";
import { usePhotoUpload } from "./use-photo-upload";
import { useVoiceRecorder, type VoiceRecorder } from "./use-voice-recorder";

export interface Uploads {
  photo: ReturnType<typeof usePhotoUpload>;
  voice: VoiceRecorder;
  /** The wish is not complete yet. */
  busy: boolean;
  /** The form was emptied. */
  reset: () => void;
}

/** Photo and voice uploads. Called above the steps, so leaving a step does not lose them. */
export function useUploads(
  update: (updates: Partial<BuilderState>) => void,
  savedVoice: VoiceClip | undefined,
  onDetails: boolean,
): Uploads {
  const photo = usePhotoUpload(update);
  const voice = useVoiceRecorder(update, savedVoice);
  const { leave } = voice;

  useEffect(() => {
    if (!onDetails) leave();
  }, [onDetails, leave]);

  return {
    photo,
    voice,
    busy: photo.isUploading || voice.busy,
    reset: () => {
      photo.cancel();
      voice.forget();
    },
  };
}
