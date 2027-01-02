"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CustomTheme } from "../custom/theme";
import { usePreviewLink } from "./use-preview-link";

const VIEW_W = 390;
const VIEW_H = 844;
const DEBOUNCE_MS = 400;

interface TemplateFrameProps {
  templateId: string;
  recipientName: string;
  senderName: string;
  message: string;
  occasion: string;
  photo?: string;
  /** Look of a "Make your own" wish. */
  theme?: CustomTheme;
  /** Raise this number to show the cover of the look and let it open. */
  playId?: number;
  /** Rendered pixel width; height follows the 390x844 phone ratio. Ignored with `cover`. */
  width?: number;
  /** Fill the parent box instead: scale to cover it, centred, cropping the overflow. */
  cover?: boolean;
  /** With `cover`: keep the top of the card in view instead of the middle. */
  alignTop?: boolean;
  className?: string;
  title: string;
}

/** Only what needs a fresh page. The words and the look are sent to it as messages. */
function buildSrc(p: TemplateFrameProps): string {
  const q = new URLSearchParams({ t: p.templateId, occasion: p.occasion });
  // Inline data: photos (local upload fallback) are too long for a URL; preview without them.
  if (p.photo && !p.photo.startsWith("data:")) q.set("photo", p.photo);
  return `/preview?${q.toString()}`;
}

/** Non-interactive template preview rendered in a real 390x844 viewport via an iframe. */
export function TemplateFrame(props: TemplateFrameProps): React.JSX.Element {
  const { width = VIEW_W, cover = false, alignTop = false, className, title } = props;
  const target = buildSrc(props);
  const content = JSON.stringify({
    recipientName: props.recipientName,
    senderName: props.senderName,
    message: props.message,
    theme: props.theme,
  });
  const [src, setSrc] = useState(target);
  const frameRef = useRef<HTMLIFrameElement>(null);
  /** The address whose card is on the screen; a new frame is covered until it has drawn. */
  const [drawn, setDrawn] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (target === src) return;
    const id = setTimeout(() => setSrc(target), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [target, src]);

  usePreviewLink({
    frameRef,
    src,
    content,
    playId: props.playId,
    onDrawn: setDrawn,
    // Only a top-aligned cover crops the bottom of the page.
    visibleHeight: (): number | undefined => {
      const el = boxRef.current;
      if (!cover || !alignTop || !el?.clientWidth) return undefined;
      const scale = Math.max(el.clientWidth / VIEW_W, el.clientHeight / VIEW_H);
      return Math.min(VIEW_H, Math.round(el.clientHeight / scale));
    },
  });

  useEffect(() => {
    const el = boxRef.current;
    if (!cover || !el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [cover]);

  const scale = cover ? Math.max(box.w / VIEW_W, box.h / VIEW_H) : width / VIEW_W;
  const left = cover ? (box.w - VIEW_W * scale) / 2 : 0;
  const top = cover && !alignTop ? (box.h - VIEW_H * scale) / 2 : 0;
  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={title}
      className={`relative overflow-hidden bg-ground ${cover ? "h-full w-full" : ""} ${className ?? ""}`}
      style={cover ? undefined : { width, height: (width * VIEW_H) / VIEW_W }}
    >
      {/* A new frame for a new page: changing `src` would add a browser history entry. */}
      <iframe
        key={src}
        ref={frameRef}
        src={src}
        title={title}
        aria-hidden="true"
        tabIndex={-1}
        loading="lazy"
        className="pointer-events-none absolute left-0 top-0 border-0"
        style={{
          width: VIEW_W,
          height: VIEW_H,
          transform: `translate(${left}px, ${top}px) scale(${scale})`,
          transformOrigin: "top left",
          visibility: cover && box.w === 0 ? "hidden" : undefined,
        }}
      />
      {drawn !== src && (
        <div className="absolute inset-0 bg-ground">
          <div className="h-full animate-pulse bg-hairline/60 motion-reduce:animate-none" />
        </div>
      )}
    </div>
  );
}
