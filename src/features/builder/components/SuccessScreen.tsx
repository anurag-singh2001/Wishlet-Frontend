"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useToast } from "@/components/ui";
import { TemplateFrame } from "@/features/templates/components/TemplateFrame";
import { useReactionsSetting } from "@/features/wishes/hooks/use-reactions-setting";
import { getWishToken, removeWishToken } from "@/lib/wish-tokens";
import { OpensUntil } from "@/features/keep/components/OpensUntil";
import { useDeleteWish } from "../hooks/use-delete-wish";
import { DeleteWishSheet } from "./DeleteWishSheet";
import { SaveToAccount } from "./SaveToAccount";
import { PersonalLinks } from "./PersonalLinks";
import { ShareActions } from "./ShareActions";
import { wishTheme } from "../lib/custom-wish";
import type { BuilderState } from "../types";

interface SuccessScreenProps {
  url: string;
  slug: string;
  expiresAt?: string;
  state: BuilderState;
  onReset: () => void;
  onDeleted: () => void;
}

const LINK =
  "flex h-11 items-center justify-center rounded-control text-[15px] font-bold text-brand focus-visible:outline-2 focus-visible:outline-brand";

export function SuccessScreen({
  url,
  slug,
  expiresAt,
  state,
  onReset,
  onDeleted,
}: SuccessScreenProps): React.ReactElement {
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const { remove, deleting, error, clearError } = useDeleteWish(() => {
    toast("Wish deleted");
    onDeleted();
  });
  // Always the server's answer, never our own estimate.
  const [ends, setEnds] = useState(expiresAt);
  const [lost, setLost] = useState(false);
  const reactions = useReactionsSetting(slug, getWishToken(slug), state.reactionsEnabled !== false);
  const name = state.recipientName.trim();
  const group = state.audience === "group";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col p-5 safe-top">
      <div className="flex justify-end">
        <Link href="/" aria-label="Close" className="flex h-11 w-11 items-center justify-center">
          <X size={22} aria-hidden="true" />
        </Link>
      </div>

      <div className="flex flex-col items-center gap-3.5 text-center">
        <div className="h-[230px] w-[150px] overflow-hidden rounded-[22px] border-[6px] border-ink shadow-xl">
          <TemplateFrame
            templateId={state.templateId}
            recipientName={name}
            senderName={state.senderName}
            message={state.message}
            occasion={state.occasion}
            photo={state.photos[0]}
            theme={wishTheme(state)}
            cover
            title={`Preview of ${name || "your"} wish`}
          />
        </div>
        <h1 className="font-display text-[30px] font-extrabold text-ink">
          {group
            ? "Your group wish is ready"
            : name
              ? `${name}'s wish is ready`
              : "Your wish is ready"}
        </h1>
        <p className="text-[15px] leading-normal text-[#4B4766]">
          Only people you send the link to can open it.
        </p>
        {lost ? (
          <p role="status" className="text-[13px] font-bold text-[#8A4B00]">
            This wish has ended or was removed, so its link no longer opens.
          </p>
        ) : (
          <OpensUntil
            slug={slug}
            expiresAt={ends}
            added={{ photo: state.photos.length > 0, voice: Boolean(state.voice) }}
            onChanged={setEnds}
            onGone={() => {
              removeWishToken(slug);
              setLost(true);
            }}
            className="justify-center"
          />
        )}
        <p className="flex items-center justify-center text-[13px] text-[#4B4766]">
          {reactions.enabled ? "Recipients can react" : "Reactions are off"} ·
          <button
            type="button"
            disabled={reactions.busy}
            onClick={() => void reactions.toggle()}
            className="ml-1 flex min-h-11 items-center px-1 font-bold text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-60"
          >
            {reactions.enabled ? "Turn off" : "Turn on"}
          </button>
        </p>
      </div>

      <SaveToAccount />

      <div className="mt-6">
        <ShareActions
          url={url}
          slug={slug}
          senderName={state.senderName}
          recipientName={group ? "everyone" : name}
        />
        {group && <PersonalLinks url={url} senderName={state.senderName} />}
      </div>

      <div className="mt-auto flex flex-col gap-1 border-t border-hairline pt-3">
        <a href={url} target="_blank" rel="noreferrer" className={LINK}>
          View the wish
        </a>
        <button type="button" onClick={onReset} className={LINK}>
          Create another
        </button>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="h-11 rounded-control text-[15px] font-bold text-[#B42318] focus-visible:outline-2 focus-visible:outline-brand"
        >
          Delete this wish
        </button>
      </div>

      <DeleteWishSheet
        open={confirming}
        name={name}
        deleting={deleting}
        error={error}
        onConfirm={() => void remove(slug)}
        onClose={() => {
          setConfirming(false);
          clearError();
        }}
      />
    </div>
  );
}
