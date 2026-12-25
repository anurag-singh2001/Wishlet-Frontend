"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { TemplateProps } from "../types";
import { kalam, yeseva } from "../kit/fonts";
import { useReveal } from "../components/use-reveal";
import { WishletBranding } from "../components/WishletBranding";
import {
  Letter,
  Night,
  preloadArt,
  SnowGlobe,
  TITLE_FONT,
  usePhoneShake,
} from "./christmas-snowglobe-parts";

const SHAKE_MS = 1600;

/** Tap or shake a snow globe; the snow whirls and the photo and letter appear. */
export default function ChristmasSnowglobe({
  recipientName,
  senderName,
  message,
  photos,
  autoOpen,
}: TemplateProps): React.JSX.Element {
  preloadArt(photos[0]);
  const reduced = useReducedMotion() ?? false;
  const { isOpen, open, coverProps, headingRef, announce } = useReveal({ autoOpen, reduced });
  const [shaking, setShaking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const shake = useCallback((): void => {
    if (timer.current) return;
    setShaking(true);
    timer.current = setTimeout(open, reduced ? 0 : SHAKE_MS);
  }, [open, reduced]);
  const canShake = usePhoneShake(!isOpen, shake);

  const rise = (delay: number): object =>
    reduced || autoOpen
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: "easeOut" },
        };

  return (
    <div
      className={`${yeseva.variable} ${kalam.variable} relative min-h-[100dvh] overflow-hidden bg-[linear-gradient(180deg,#071a1c_0%,#103a3a_55%,#1f5550_100%)] text-[#fbf7f0]`}
    >
      <Night gust={shaking ? 1 : 0} />
      {announce}
      {isOpen ? (
        <main className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center px-6 pb-[120px] pt-9 text-center">
          <div className="w-[270px]">
            <SnowGlobe name={recipientName} photoUrl={photos[0]} reduced={reduced} />
          </div>
          <motion.h1
            {...rise(0.5)}
            ref={headingRef}
            tabIndex={-1}
            style={TITLE_FONT}
            className="mb-6 mt-4 text-[42px] leading-[1.1] outline-none"
          >
            Merry
            <br />
            Christmas
          </motion.h1>
          <motion.div {...rise(0.9)} className="w-full">
            <Letter to={recipientName} from={senderName} message={message} />
          </motion.div>
          <WishletBranding
            theme="night"
            className="mt-7 rounded-full bg-[#071a1c]/85 !px-2 !py-0"
          />
        </main>
      ) : (
        <main className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center gap-6 px-6 pb-24 pt-10 text-center">
          <h1
            style={TITLE_FONT}
            className={`max-w-full break-words leading-[1.2] [text-wrap:balance] ${
              recipientName.length > 24 ? "text-[22px]" : "text-[32px]"
            }`}
          >
            {recipientName}, someone sent you a little snow
          </h1>
          <button
            type="button"
            {...coverProps}
            onClick={shake}
            aria-label="Open your wish"
            className={`w-[min(300px,42dvh)] rounded-[40px] ${coverProps.className}`}
          >
            <SnowGlobe name={recipientName} reduced={reduced} shaking={shaking && !reduced} />
          </button>
          <p className="text-[17px] font-bold text-[#ffe09a]">
            {canShake ? "Tap or shake the globe" : "Tap the globe"}
          </p>
        </main>
      )}
    </div>
  );
}
