"use client";
import React, { useEffect, useState } from "react";
import { motion, useReducedMotion, type Transition } from "framer-motion";
import { Envelope } from "../templates/birthday-minimal-parts/Envelope";
import { CARD_FONTS } from "./card-fonts";
import { ThemeSticker } from "./ThemeSticker";
import { isDarkPalette, PALETTES, wishLine, type CustomTheme } from "./theme";

const RING = "focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-current";

interface CustomCoverProps {
  theme: CustomTheme;
  onOpen: () => void;
  transition: Transition;
}

/** What the recipient sees first: an envelope to unseal, or a simple tap-to-open cover. */
export function CustomCover({ theme, onOpen, transition }: CustomCoverProps): React.JSX.Element {
  const reduce = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const { background, accent, soft } = PALETTES[theme.palette];
  const paper = isDarkPalette(theme.palette) ? "#F4E8CF" : background;
  const line = wishLine(theme.occasionName);
  const font = CARD_FONTS[theme.font];

  useEffect(() => {
    if (!opening) return;
    const t = setTimeout(onOpen, reduce ? 0 : 1000);
    return () => clearTimeout(t);
  }, [opening, reduce, onOpen]);

  const heading = (
    <h2
      className={`w-full break-words ${font.nameClass}`}
      style={{ fontFamily: font.family, fontWeight: font.weight }}
    >
      {line}
    </h2>
  );
  const hint = (text: string): React.JSX.Element => (
    <p className="mt-3 text-sm font-semibold">{text}</p>
  );

  return (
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
            <ThemeSticker sticker={theme.sticker} palette={theme.palette} height={132} />
          </motion.span>
          {heading}
          {hint("Tap to open")}
        </button>
      )}
    </motion.div>
  );
}
