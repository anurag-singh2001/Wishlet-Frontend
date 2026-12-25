"use client";

import { useFestivalScene } from "./FestivalProvider";

// Three hand-picked drifts on a 300x40 box, stretched to the width they sit on.
const SHAPES = [
  "M0 12Q0 3 12 3Q80 -1 150 2T288 3Q300 3 300 12V16Q294.7 23.5 273.4 23.5T246.8 15Q240.1 27.4 213.2 27.4T179.6 15Q176.9 23.4 166.1 23.4T152.6 15Q148.7 19.6 133.1 19.6T113.6 15Q109.7 19 94 19T74.5 15Q70.4 35.6 53.8 35.6T33 15Q29.7 17.2 16.5 17.2T0 15Z",
  "M0 12Q0 3 12 3Q80 -1 150 2T288 3Q300 3 300 12V16Q294.5 30.3 272.4 30.3T244.7 15Q240.8 15.7 225 15.7T205.2 15Q200.9 23.6 183.6 23.6T162 15Q157.6 35.6 139.6 35.6T117.2 15Q113.1 27.1 96.9 27.1T76.6 15Q71.1 34 49.2 34T21.8 15Q19.6 31.5 10.9 31.5T0 15Z",
  "M0 12Q0 3 12 3Q80 -1 150 2T288 3Q300 3 300 12V16Q296.4 36.2 281.8 36.2T263.7 15Q259 22 240 22T216.4 15Q211.7 30.7 192.9 30.7T169.4 15Q166.1 19.5 152.7 19.5T136 15Q131.2 24.3 112.1 24.3T88.3 15Q84.6 24.9 69.7 24.9T51.2 15Q46.1 23.2 25.6 23.2T0 15Z",
];

interface SnowCapProps {
  /** Picks a drift shape so neighbours differ. */
  variant?: number;
  /** Height in px. */
  height?: number;
}

/**
 * Snow settled on the top edge of its nearest positioned parent.
 * Renders nothing unless the active festival is snowy.
 */
export function SnowCap({ variant = 0, height = 18 }: SnowCapProps): React.JSX.Element | null {
  if (!useFestivalScene()?.snow) return null;
  const d = SHAPES[variant % SHAPES.length];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 40"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -left-[3px] -top-[7px] z-[1] w-[calc(100%+6px)] overflow-visible"
      style={{ height }}
    >
      <path d={d} fill="#BFD3D6" transform="translate(0 3)" />
      <path d={d} fill="#fff" />
    </svg>
  );
}
