"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useActiveFestival } from "@/features/festivals/components/FestivalProvider";
import { useSiteConfig } from "../hooks/use-site-config";

export function QuickStartOccasions(): React.JSX.Element {
  const { occasions } = useSiteConfig();
  const festival = useActiveFestival();
  const scene = festival?.scene;
  const featured = scene ? occasions.find((o) => o.id === festival.id) : undefined;
  return (
    <>
      {featured && scene && (
        <Link
          href={`/build?occasion=${featured.id}`}
          className="flex items-center gap-4 rounded-card bg-brand p-4 text-white"
        >
          <Image unoptimized src={scene.feature} alt="" width={62} height={76} />
          <span className="flex flex-col">
            <strong className="text-xl">{featured.label}</strong>
            <span className="text-sm">Make their wish today</span>
          </span>
        </Link>
      )}
      <div className="scrollbar-hide -mx-5 flex gap-2.5 overflow-x-auto px-5">
        {occasions
          .filter((o) => o !== featured)
          .map((o) => (
            <Link
              key={o.id}
              href={`/build?occasion=${o.id}`}
              className="flex-none rounded-2xl border border-hairline bg-surface px-3.5 py-3 text-sm font-bold text-ink"
            >
              {o.label}
            </Link>
          ))}
      </div>
    </>
  );
}
