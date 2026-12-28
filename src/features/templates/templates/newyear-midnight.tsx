"use client";
import React from "react";
import { preload } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import type { TemplateProps } from "../types";
import { bricolage, playfair } from "../kit/fonts";
import { newYearFor } from "../kit/new-year";
import { WishPhoto } from "../components/WishPhoto";
import { WishletBranding } from "../components/WishletBranding";
import { FireworksCanvas } from "@/features/festivals/components/FireworksCanvas";
import { Bubbles, Flutes } from "./newyear-midnight-parts";

const DISPLAY = { fontFamily: "var(--font-bricolage), sans-serif" };
const SERIF = { fontFamily: "var(--font-playfair), serif" };
const GOLD_TEXT =
  "bg-[linear-gradient(180deg,#fff3c4_0%,#f5d77a_45%,#c99a2e_100%)] bg-clip-text text-transparent";

export default function NewYearMidnight({
  recipientName,
  senderName,
  message,
  photos,
}: TemplateProps): React.JSX.Element {
  preload("/festive/newyear/scene.svg", { as: "image" });
  const reduced = useReducedMotion() ?? false;
  const photoUrl = photos && photos.length > 0 ? photos[0] : null;
  const year = newYearFor();

  const rise = (delay: number): object =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: "easeOut" },
        };

  return (
    <div
      className={`${bricolage.variable} ${playfair.variable} relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#070b22] px-6 pb-48 pt-14 text-[#f7f6fb]`}
    >
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[url(/festive/newyear/scene.svg)] bg-[length:max(640px,calc(100%+265px))_auto] bg-[position:right_-235px_bottom_0] bg-no-repeat sm:bg-[length:max(120%,1300px)_auto] sm:bg-[position:calc(50%+130px)_bottom]" />
        {/* Keeps the words clear of the lit windows. */}
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_300px_62%_at_50%_50%,rgba(7,11,34,0.86)_40%,transparent)] sm:block" />
        <FireworksCanvas bursts={3} className="inset-x-0 top-0 h-[230px] w-full opacity-90" />
        <Bubbles reduced={reduced} />
      </div>

      <main className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <motion.div {...rise(0.4)} className="mb-5">
          {photoUrl ? (
            <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-[#f5d77a] shadow-[0_0_40px_rgba(245,215,122,0.45)]">
              <WishPhoto src={photoUrl} alt="A happy memory" className="h-full w-full" />
            </div>
          ) : (
            <Flutes size={120} />
          )}
        </motion.div>

        <motion.p
          {...rise(0.9)}
          style={SERIF}
          className="text-sm uppercase tracking-[0.35em] text-[#f5d77a]"
        >
          Happy New Year
        </motion.p>
        <motion.h1
          {...(reduced
            ? {}
            : {
                initial: { opacity: 0, scale: 0.6 },
                animate: { opacity: 1, scale: 1 },
                transition: { duration: 0.8, delay: 1.1, type: "spring", bounce: 0.35 },
              })}
          style={DISPLAY}
          suppressHydrationWarning
          className={`${GOLD_TEXT} text-[6.5rem] font-bold leading-none tracking-tight drop-shadow-[0_0_24px_rgba(245,215,122,0.35)]`}
        >
          {year}
        </motion.h1>
        <motion.p
          {...rise(1.5)}
          style={SERIF}
          className="mt-3 max-w-full break-words text-2xl font-semibold"
        >
          {recipientName}
        </motion.p>

        <motion.p
          {...rise(1.8)}
          style={SERIF}
          className="mt-6 max-w-full whitespace-pre-wrap break-words text-lg italic leading-relaxed text-[#e4e2f5]"
        >
          {message}
        </motion.p>

        <motion.div {...rise(2.1)} className="mt-8" style={SERIF}>
          <p className="text-sm text-[#f5d77a]">Here&apos;s to your best year yet,</p>
          <p className="break-words text-2xl font-semibold">{senderName}</p>
        </motion.div>

        <motion.div {...rise(2.5)} className="mt-8">
          <WishletBranding theme="gold" className="rounded-full bg-[#070b22]/85 !py-0" />
        </motion.div>
      </main>
    </div>
  );
}
