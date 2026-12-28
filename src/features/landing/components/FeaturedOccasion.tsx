import Image from "next/image";
import Link from "next/link";
import { ConfettiCap } from "@/features/festivals/components/ConfettiCap";
import type { FestivalScene } from "@/features/festivals/types";
import { designsLabel } from "../lib/occasion-icons";

const TAG = "polygon(56px 0, calc(100% - 56px) 0, 100% 56px, 100% 100%, 0 100%, 0 56px)";

/** Christmas: a gift tag on a loop of twine. */
function GiftTag(): React.JSX.Element {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-brand transition-colors group-hover:bg-brand-hover"
        style={{ clipPath: TAG }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 60 50"
        className="absolute left-1/2 top-0 w-[60px] -translate-x-1/2 overflow-visible"
      >
        <circle cx="30" cy="32" r="15" fill="var(--color-sunshine)" />
        <circle cx="30" cy="32" r="8" fill="var(--color-ground)" />
        <path
          d="M30 32Q8 -8 26 -26Q40 -38 46 -20Q48 0 30 32"
          fill="none"
          stroke="#8A6A2A"
          strokeWidth="3"
        />
      </svg>
    </>
  );
}

// Stepped art-deco corners, `i` px inside the card edge.
const deco = (i: number): string => {
  const [a, b, c] = [i, i + 14, i + 28].map((n) => `${n}px`);
  const [x, y, z] = [a, b, c].map((n) => `calc(100% - ${n})`);
  return `polygon(${c} ${a}, ${z} ${a}, ${z} ${b}, ${y} ${b}, ${y} ${c}, ${x} ${c}, ${x} ${z}, ${y} ${z}, ${y} ${y}, ${z} ${y}, ${z} ${x}, ${c} ${x}, ${c} ${y}, ${b} ${y}, ${b} ${z}, ${a} ${z}, ${a} ${c}, ${b} ${c}, ${b} ${b}, ${c} ${b})`;
};

/** New Year: a gilt-edged invitation to the midnight party. */
function Invitation(): React.JSX.Element {
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <span className="absolute inset-0 bg-brand" style={{ clipPath: deco(0) }} />
      <span className="absolute inset-0 bg-sunshine" style={{ clipPath: deco(7) }} />
      <span
        className="absolute inset-0 bg-brand transition-colors group-hover:bg-brand-hover"
        style={{ clipPath: deco(9) }}
      />
      {/* Inset to the straight run between the stepped corners. */}
      <span className="absolute inset-x-8 top-0">
        <ConfettiCap variant={0} scale={1.15} />
      </span>
    </span>
  );
}

interface FeaturedOccasionProps {
  id: string;
  label: string;
  image: string;
  count: number;
  effect: FestivalScene["effect"];
}

/** The live festival as a large card: a gift tag or a midnight invitation. */
export function FeaturedOccasion({
  id,
  label,
  image,
  count,
  effect,
}: FeaturedOccasionProps): React.JSX.Element {
  return (
    <Link
      href={`/build?occasion=${id}`}
      className={`group relative flex min-h-[360px] flex-col ${effect === "snow" ? "p-6" : "px-10 pb-10 pt-6"} text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand`}
    >
      {effect === "snow" ? <GiftTag /> : <Invitation />}
      <Image
        unoptimized
        src={image}
        alt=""
        width={172}
        height={210}
        className="relative mx-auto mb-3 mt-9"
      />
      <strong className="relative mt-auto font-display text-[32px] font-extrabold leading-[1.1]">
        {label}
      </strong>
      <span className="relative mt-1.5">{designsLabel(count)}, ready to send today</span>
    </Link>
  );
}
