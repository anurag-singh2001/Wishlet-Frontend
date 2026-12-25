"use client";
import React, { useEffect, useState } from "react";
import { preload } from "react-dom";
import { motion } from "framer-motion";
import { Moon } from "@/features/festivals/components/SceneBackdrop";
import { SnowCanvas } from "@/features/festivals/components/SnowCanvas";
import { WishPhoto } from "../components/WishPhoto";

const ART = "/festive/christmas";
export const TITLE_FONT = { fontFamily: "var(--font-yeseva), serif" };
export const HAND_FONT = { fontFamily: "var(--font-kalam), cursive" };

/** Fetches the art and photo up front, so the globe is ready the moment it is opened. */
export function preloadArt(photoUrl?: string): void {
  for (const name of photoUrl ? ["globe", "globe-photo"] : ["globe"]) {
    preload(`${ART}/${name}.svg`, { as: "image", fetchPriority: "high" });
  }
  if (photoUrl) preload(photoUrl, { as: "image" });
}

/** Night sky, treeline and snowfall behind the whole wish. */
export function Night({ gust }: { gust: number }): React.JSX.Element {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <Moon className="right-8 top-10 h-10 w-10" />
      <div
        className="absolute inset-x-0 bottom-0 h-[150px] bg-cover bg-bottom"
        style={{ backgroundImage: `url(${ART}/trees.svg)` }}
      />
      <SnowCanvas gust={gust} />
    </div>
  );
}

interface GlobeProps {
  name: string;
  /** Shown inside the glass; without one (or if it fails to load) a village fills the globe. */
  photoUrl?: string | null;
  reduced: boolean;
  shaking?: boolean;
}

/** Glass snow globe with the recipient's name on its wooden base. Fills its parent's width. */
export function SnowGlobe({ name, photoUrl, reduced, shaking }: GlobeProps): React.JSX.Element {
  const [failed, setFailed] = useState(false);
  const photo = photoUrl && !failed ? photoUrl : null;
  const plate = name.length > 9 ? "5cqw" : name.length > 6 ? "6cqw" : "7.6cqw";
  return (
    <div
      className={`relative aspect-[360/440] w-full origin-[50%_95%] drop-shadow-[0_0_40px_rgba(255,199,102,0.36)] [container-type:inline-size] ${
        shaking ? "animate-globe-shake" : ""
      }`}
    >
      {photo && (
        <motion.div
          className="absolute left-[8.4%] top-[3.5%] aspect-square w-[83.2%] overflow-hidden rounded-full bg-[#134244]"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        >
          <WishPhoto
            src={photo}
            alt="A photo shared with this wish"
            className="h-full w-full"
            onFail={() => setFailed(true)}
          />
        </motion.div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${ART}/${photo ? "globe-photo" : "globe"}.svg`}
        alt=""
        className="relative h-full w-full"
      />
      <span
        style={{ ...TITLE_FONT, fontSize: plate }}
        className="absolute left-[30%] top-[78.6%] flex h-[10.5%] w-[40%] items-center justify-center text-[#4a2311]"
      >
        <span className="line-clamp-2 break-words px-1.5 leading-[1.15]">{name}</span>
      </span>
    </div>
  );
}

function Stamp(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 54 64"
      width="54"
      height="64"
      aria-hidden="true"
      className="absolute right-4 top-4"
    >
      <rect
        x="2"
        y="2"
        width="50"
        height="60"
        fill="#fff"
        stroke="#B3122E"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <rect x="8" y="8" width="38" height="48" fill="#12382F" />
      <path d="M27 14l8 13h-4l7 11h-5l7 11H14l7-11h-5l7-11h-4z" fill="#EAF3F1" />
      <rect x="25" y="49" width="4" height="5" fill="#7A4A2A" />
    </svg>
  );
}

/** The message as a handwritten letter; grows with long messages. */
export function Letter({
  to,
  from,
  message,
}: {
  to: string;
  from: string;
  message: string;
}): React.JSX.Element {
  const tilt = message.length > 200 ? "-rotate-[0.4deg]" : "-rotate-1";
  return (
    <div
      style={HAND_FONT}
      className={`relative w-full rounded-md bg-[#fffbf2] px-6 pb-6 pt-7 text-left text-[#2a2320] shadow-[0_14px_30px_rgba(3,14,13,0.45)] ${tilt}`}
    >
      <Stamp />
      <p className="min-h-[52px] break-words pr-[72px] text-2xl font-bold leading-[1.3]">
        Dear {to},
      </p>
      <p className="mt-2.5 whitespace-pre-wrap break-words text-[19px] leading-[1.55]">{message}</p>
      <p className="mt-4 text-[19px] leading-[1.4]">With love and cheer,</p>
      <p className="break-words text-[25px] font-bold leading-[1.3] text-[#b3122e]">{from}</p>
    </div>
  );
}

const SHAKE_FORCE = 14;

/**
 * Calls `onShake` when the phone is shaken. Returns true once the device is known to report
 * motion (iOS needs a permission prompt, so there it stays false and tapping is the way in).
 */
export function usePhoneShake(active: boolean, onShake: () => void): boolean {
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    if (!active) return;
    let last: { x: number; y: number; z: number } | null = null;
    const onMotion = (e: DeviceMotionEvent): void => {
      const a = e.accelerationIncludingGravity;
      if (a?.x == null || a.y == null || a.z == null) return;
      const now = { x: a.x, y: a.y, z: a.z };
      setSupported(true);
      if (last && Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z) > SHAKE_FORCE) {
        onShake();
      }
      last = now;
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [active, onShake]);
  return supported;
}
