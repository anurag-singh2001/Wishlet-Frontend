"use client";
import React, { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { TemplateProps } from "../types";
import { AmbientGlow } from "../components/animations/AmbientGlow";
import { KenBurnsPhoto } from "../components/animations/KenBurnsPhoto";
import { useReveal } from "../components/use-reveal";
import { WishletBranding } from "../components/WishletBranding";
import { CARD_FONTS, CARD_FONT_VARIABLES } from "../custom/card-fonts";
import { CustomCover } from "../custom/CustomCover";
import { EdgeEffect } from "../custom/EdgeEffect";
import { isDarkPalette, PALETTES, toSafeTheme } from "../custom/theme";
import { ThemeSticker } from "../custom/ThemeSticker";

/** "Make your own": every colour, font and effect comes from `content.theme`. */
export default function CustomCanvasTemplate({
  recipientName,
  senderName,
  message,
  photos,
  content,
  autoOpen,
  previewCover,
}: TemplateProps): React.JSX.Element {
  const theme = toSafeTheme(content?.theme);
  const { background, accent, text, soft } = PALETTES[theme.palette];
  const dark = isDarkPalette(theme.palette);
  const font = CARD_FONTS[theme.font];
  const face = { fontFamily: font.family, fontWeight: font.weight };
  const photo = photos?.[0];
  const reduce = useReducedMotion();
  const direct = theme.opening === "direct";
  const { isOpen, open, reveal, headingRef, announce, transition } = useReveal({
    autoOpen: autoOpen || direct,
    reduced: reduce,
  });
  // The builder can switch to "Straight away" while the cover is still up.
  useEffect(() => {
    if (direct) reveal();
  }, [direct, reveal]);

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 50, damping: 15 } },
  };

  return (
    // overflow-clip, not hidden: the effect layer is sticky and must follow the page scroll.
    <div
      className={`${CARD_FONT_VARIABLES} relative flex min-h-[100dvh] flex-col items-center justify-center overflow-clip px-6 pb-28 pt-14 font-sans`}
      style={{ backgroundColor: background, color: text }}
    >
      <AmbientGlow color1={soft} color2={soft} opacity={dark ? 0.3 : 0.4} />
      {isOpen && <EdgeEffect key={theme.effect} effect={theme.effect} palette={theme.palette} />}
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <CustomCover
            key="cover"
            theme={theme}
            // A cover that opens itself must not pull focus into the preview frame.
            onOpen={previewCover ? reveal : open}
            transition={transition}
            openAfterMs={previewCover?.openAfterMs}
            height={previewCover?.height}
          />
        ) : (
          <motion.div
            key="card"
            initial={previewCover && reduce ? false : "hidden"}
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.16, delayChildren: 0.15 } } }}
            className="relative z-10 flex w-full max-w-xl flex-col items-center px-4 text-center"
          >
            <motion.div variants={item} className="mb-6">
              <ThemeSticker sticker={theme.sticker} palette={theme.palette} />
            </motion.div>
            <motion.h1
              variants={item}
              ref={headingRef}
              tabIndex={-1}
              className={`w-full text-balance break-words focus:outline-none ${font.titleClass}`}
              style={{ ...face, color: accent }}
            >
              {theme.title}
            </motion.h1>
            <motion.p
              variants={item}
              className={`mt-4 w-full break-words ${font.nameClass}`}
              style={face}
            >
              {recipientName}
            </motion.p>
            {photo && (
              <motion.div
                variants={item}
                className="mt-9 w-full max-w-xs rounded-[20px] p-2.5 shadow-xl"
                style={{ backgroundColor: dark ? soft : "#FFFFFF" }}
              >
                <KenBurnsPhoto
                  src={photo}
                  alt="A special memory"
                  className="aspect-square w-full rounded-xl"
                />
              </motion.div>
            )}
            <motion.p
              variants={item}
              className="mt-9 w-full whitespace-pre-wrap break-words text-[17px] leading-relaxed sm:text-lg"
            >
              {message}
            </motion.p>
            {senderName && (
              <motion.div variants={item} className="mt-10 w-full">
                <p className="mb-1 text-sm">With love,</p>
                <p className={`break-words ${font.nameClass}`} style={{ ...face, color: accent }}>
                  {senderName}
                </p>
              </motion.div>
            )}
            <motion.div variants={item} className="-mx-6 mt-14">
              <WishletBranding theme={dark ? "night" : "neutral"} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {announce}
    </div>
  );
}
