"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type Transition } from "framer-motion";
import { Envelope } from "../templates/birthday-minimal-parts/Envelope";
import { CARD_FONTS } from "./card-fonts";
import { themeColours } from "./colours";
import { SealSticker } from "./SealSticker";
import { useFitWords } from "./use-fit-words";
import { ThemeSticker } from "./ThemeSticker";
import type { CustomTheme } from "./theme";
import { wishLine } from "./wording";

const RING = "focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-current";

/** Room the tallest cover needs at full size. */
const COVER_HEIGHT = 430;

interface CustomCoverProps {
  theme: CustomTheme;
  onOpen: () => void;
  transition: Transition;
  /** Builder preview: open without a tap after this long. */
  openAfterMs?: number;
  /** Builder preview: fit the cover into this much of the top of the page. */
  height?: number;
}

/** What the recipient sees first: an envelope to unseal, or a simple tap-to-open cover. */
export function CustomCover({
  theme,
  onOpen,
  transition,
  openAfterMs,
  height,
}: CustomCoverProps): React.JSX.Element {
  const reduce = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const { background, accent, soft, dark, far } = themeColours(theme);
  const paper = dark ? "#F4E8CF" : background;
  const line = wishLine(theme.occasionName);
  const font = CARD_FONTS[theme.font];
  const fitLine = useFitWords<HTMLHeadingElement>(`${theme.font}|${line}`);

  useEffect(() => {
    if (!opening) return;
    const t = setTimeout(onOpen, reduce ? 0 : 1000);
    return () => clearTimeout(t);
  }, [opening, reduce, onOpen]);

  const sealed = useRef(theme.opening === "envelope");
  useEffect(() => {
    sealed.current = theme.opening === "envelope";
  }, [theme.opening]);
  useEffect(() => {
    if (openAfterMs === undefined) return;
    const t = setTimeout(() => (sealed.current ? setOpening(true) : onOpen()), openAfterMs);
    return () => clearTimeout(t);
  }, [openAfterMs, onOpen]);

  const heading = (
    <h2
      ref={fitLine}
      className={`w-full break-words ${font.nameClass}`}
      style={{ fontFamily: font.family, fontWeight: font.weight }}
    >
      {line}
    </h2>
  );
  const hint = (text: string): React.JSX.Element => (
    <p className="mt-3 text-sm font-semibold">{text}</p>
  );

  const cover = (
    <motion.div
      initial={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06, filter: "blur(8px)" }}
      transition={transition}
      className="relative z-10 flex w-full max-w-sm flex-col items-center text-center"
    >
      {theme.opening === "envelope" ? (
        <>
          <Envelope
            opening={opening}
            onOpen={() => setOpening(true)}
            label={`Open: ${line}`}
            ring={RING}
            sealArt={<SealSticker sticker={theme.sticker} accent={background} soft={far} />}
            colors={{
              paper: ["#FFFFFF", paper],
              flap: "#FFFDF9",
              edge: soft,
              seal: [soft, accent],
              sealRing: "#FFFFFF",
              sealIcon: "#FFFFFF",
            }}
          />
          <div className="mt-9 w-full">{heading}</div>
          {hint("Tap the seal to open")}
        </>
      ) : (
        <button
          type="button"
          onClick={onOpen}
          className={`flex w-full cursor-pointer flex-col items-center rounded-3xl px-4 py-8 ${RING}`}
        >
          <motion.span
            className="mb-8 block"
            animate={reduce ? undefined : { y: [0, -10, 0], rotate: [-3, 3, -3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <ThemeSticker sticker={theme.sticker} accent={accent} soft={soft} height={132} />
          </motion.span>
          {heading}
          {hint("Tap to open")}
        </button>
      )}
    </motion.div>
  );

  if (height === undefined) return cover;
  return (
    <div
      className="absolute inset-x-0 top-0 z-10 flex items-center justify-center px-6"
      style={{ height }}
    >
      <div
        className="flex w-full flex-none justify-center"
        style={{ transform: `scale(${Math.min(1, height / COVER_HEIGHT)})` }}
      >
        {cover}
      </div>
    </div>
  );
}
