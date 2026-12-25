import Link from "next/link";
import { useFestivalScene } from "@/features/festivals/components/FestivalProvider";
import { SnowCap } from "@/features/festivals/components/SnowCap";
import { designsLabel, type LandingOccasion } from "../lib/occasion-icons";

export function OccasionCard({
  occasion: o,
  count,
  index,
}: {
  occasion: LandingOccasion;
  count: number;
  index: number;
}): React.JSX.Element {
  const snowy = useFestivalScene()?.snow === true;
  return (
    <Link
      href={`/build?occasion=${o.id}`}
      className={`relative flex h-full flex-col gap-2.5 rounded-[20px] border p-4 transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:gap-3.5 md:rounded-card md:p-6 ${
        snowy ? "border-[#D3E2E4] bg-[#EFF5F5] pt-8 md:pt-9" : "border-hairline bg-surface"
      }`}
    >
      <SnowCap variant={index} height={26} />
      <span
        className="flex h-10 w-10 items-center justify-center rounded-[12px] md:h-12 md:w-12 md:rounded-control"
        style={{ background: o.bg }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={o.stroke}
          strokeWidth="2"
          aria-hidden="true"
        >
          {o.icon}
        </svg>
      </span>
      <strong className="text-[15px] sm:text-base md:text-lg">{o.label}</strong>
      <span className="text-sm text-muted">{designsLabel(count)}</span>
    </Link>
  );
}
