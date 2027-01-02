import React from "react";
import { Field, Input, Textarea } from "@/components/ui";
import { KeepForField } from "@/features/keep/components/KeepForField";
import { DEFAULT_KEEP } from "@/features/keep/lib/keep-for";
import { MESSAGE_MAX, type DetailErrors } from "../lib/validation";
import type { Uploads } from "../hooks/use-uploads";
import { AudienceField } from "./AudienceField";
import { MessageSuggestions } from "./MessageSuggestions";
import { PhotoField } from "./PhotoField";
import { ReactionsToggle } from "./ReactionsToggle";
import { VoiceField } from "./VoiceField";
import type { BuilderState } from "../types";

interface StepDetailsProps {
  state: BuilderState;
  errors: DetailErrors;
  update: (updates: Partial<BuilderState>) => void;
  /** Held above this step, so an upload carries on if the step is left. */
  uploads: Uploads;
  /** Shown under the photo. */
  photoExtra?: React.ReactNode;
}

export function StepDetails({
  state,
  errors,
  update,
  uploads,
  photoExtra,
}: StepDetailsProps): React.ReactElement {
  const { isUploading, uploadError, handleUpload, removePhoto } = uploads.photo;

  return (
    <div className="flex flex-col gap-3.5">
      <h1 className="font-display text-[28px] font-extrabold text-ink">Make it personal</h1>
      <AudienceField state={state} error={errors.recipientName} update={update} />
      <Field id="b-msg" label="Your message" error={errors.message}>
        <Textarea
          id="b-msg"
          rows={4}
          value={state.message}
          error={errors.message}
          placeholder="Write something nice..."
          onChange={(e) => update({ message: e.target.value })}
        />
        <span className="self-end text-[13px] text-[#4B4766]">
          {state.message.length} / {MESSAGE_MAX}
        </span>
      </Field>
      <MessageSuggestions
        occasion={state.occasion}
        occasionName={state.theme?.occasionName}
        message={state.message}
        onPick={(text) => update({ message: text })}
      />
      <Field id="b-from" label="From" error={errors.senderName}>
        <Input
          id="b-from"
          value={state.senderName}
          error={errors.senderName}
          maxLength={60}
          autoComplete="given-name"
          placeholder="Your name"
          onChange={(e) => update({ senderName: e.target.value })}
        />
      </Field>
      <PhotoField
        photoUrl={state.photos[0]}
        isUploading={isUploading}
        error={uploadError}
        onUpload={handleUpload}
        onRemove={removePhoto}
      />
      {photoExtra}
      <VoiceField recorder={uploads.voice} />
      <ReactionsToggle
        enabled={state.reactionsEnabled ?? true}
        onChange={(reactionsEnabled) => update({ reactionsEnabled })}
      />
      <KeepForField
        value={state.keep ?? DEFAULT_KEEP}
        onChange={(keep) => update({ keep })}
        error={errors.keep}
        hasPhoto={state.photos.length > 0}
        hasVoice={Boolean(state.voice)}
      />
    </div>
  );
}
