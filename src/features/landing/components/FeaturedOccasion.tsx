import Image from "next/image";
import Link from "next/link";
import { designsLabel } from "../lib/occasion-icons";

const TAG = "polygon(56px 0, calc(100% - 56px) 0, 100% 56px, 100% 100%, 0 100%, 0 56px)";

interface FeaturedOccasionProps {
  id: string;
  label: string;
  image: string;
  count: number;
}

/** The live festival as a large gift tag on a loop of twine. */
export function FeaturedOccasion({
  id,
  label,
  image,
  count,
}: FeaturedOccasionProps): React.JSX.Element {
  return (
    <Link
      href={`/build?occasion=${id}`}
      className="group relative flex min-h-[360px] flex-col p-6 text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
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
