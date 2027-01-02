"use client";
import React, { useCallback, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { TemplateProps } from "../types";
import { AmbientGlow } from "../components/animations/AmbientGlow";
import { KenBurnsPhoto } from "../components/animations/KenBurnsPhoto";
import { useReveal } from "../components/use-reveal";
import { WishletBranding } from "../components/WishletBranding";
import { CARD_FONTS, CARD_FONT_VARIABLES } from "../custom/card-fonts";
import { CardStickers, cornerPadding } from "../custom/CardStickers";
import { themeColours } from "../custom/colours";
import { CustomCover } from "../custom/CustomCover";
import { EdgeEffect } from "../custom/EdgeEffect";
import { PatternLayer } from "../custom/PatternLayer";
import { PHOTO_SHAPES } from "../custom/photo-shape";
import { TITLE_SCALE } from "../custom/sizes";
import { toSafeTheme } from "../custom/theme";
import { useFitWords } from "../custom/use-fit-words";
import { closingLine } from "../custom/wording";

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
  const colours = themeColours(theme);
  const { background, accent, text, soft, dark } = colours;
  const left = theme.align === "left";
  const shape = PHOTO_SHAPES[theme.photoShape];
  const closing = closingLine(theme);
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

  const sizing = `${theme.font}|${theme.titleSize}|${theme.align}`;
  const fitTitle = useFitWords<HTMLHeadingElement>(`${sizing}|${theme.title}`);
  const fitName = useFitWords<HTMLParagraphElement>(`${sizing}|${recipientName}`);
  const fitSender = useFitWords<HTMLParagraphElement>(`${sizing}|${senderName}`);
  const titleRef = useCallback(
    (el: HTMLHeadingElement | null) => {
      headingRef(el);
      return fitTitle(el);
    },
    [headingRef, fitTitle],
  );

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 50, damping: 15 } },
  };

  return (
    // overflow-clip, not hidden: the effect layer is sticky and must follow the page scroll.
    <div
      className={`${CARD_FONT_VARIABLES} relative flex min-h-[100dvh] flex-col items-center justify-center overflow-clip px-6 pb-28 pt-14 font-sans`}
      style={{
        backgroundColor: background,
        color: text,
        ...(isOpen && cornerPadding(theme)),
      }}
    >
      <PatternLayer pattern={theme.pattern} colour={colours.pattern} />
      <AmbientGlow color1={soft} color2={soft} opacity={dark ? 0.3 : 0.4} />
      {isOpen && (
        <EdgeEffect
          key={`${theme.effect}-${theme.amount}-${theme.align}`}
          effect={theme.effect}
          colours={colours}
          amount={theme.amount}
          leftText={left}
        />
      )}
      {isOpen && theme.stickerPlace === "corners" && (
        <CardStickers theme={theme} colours={colours} />
      )}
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
            className={`relative z-10 flex w-full max-w-xl flex-col ${
              left ? "items-start pl-6 pr-4 text-left" : "items-center px-4 text-center"
            }`}
          >
            {theme.stickerPlace !== "corners" && (
              <motion.div variants={item} data-part="stickers" className="mb-6">
                <CardStickers theme={theme} colours={colours} />
              </motion.div>
            )}
            <motion.h1
              variants={item}
              ref={titleRef}
              data-part="heading"
              tabIndex={-1}
              className={`w-full text-balance break-words focus:outline-none ${font.titleClass}`}
              style={
                {
                  ...face,
                  color: accent,
                  "--title": TITLE_SCALE[theme.titleSize],
                } as React.CSSProperties
              }
            >
              {theme.title}
            </motion.h1>
            <motion.p
              variants={item}
              ref={fitName}
              className={`mt-4 w-full break-words ${font.nameClass}`}
              style={face}
            >
              {recipientName}
            </motion.p>
            {photo && (
              <motion.div
                variants={item}
                data-part="photo"
                className={`mt-9 w-full max-w-xs self-center shadow-xl ${shape.frame}`}
                style={{ backgroundColor: dark ? soft : "#FFFFFF" }}
              >
                <KenBurnsPhoto
                  src={photo}
                  alt="A special memory"
                  className={`aspect-square w-full ${shape.picture}`}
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
              <motion.div variants={item} data-part="closing" className="mt-10 w-full">
                {closing && <p className="mb-1 break-words text-sm">{closing}</p>}
                <p
                  ref={fitSender}
                  className={`break-words ${font.nameClass}`}
                  style={{ ...face, color: accent }}
                >
                  {senderName}
                </p>
              </motion.div>
            )}
            <motion.div variants={item} className="-mx-6 mt-14 self-center text-center">
              <WishletBranding theme={dark ? "night" : "neutral"} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {announce}
    </div>
  );
}
