"use client";

import Link from "next/link";
import { FestivalDecor } from "@/features/festivals/components/FestivalDecor";
import { useActiveFestival } from "@/features/festivals/components/FestivalProvider";
import { Drift, SceneBackdrop } from "@/features/festivals/components/SceneBackdrop";
import { MidnightBackdrop, Promenade } from "@/features/festivals/components/MidnightBackdrop";
import { SceneCap } from "@/features/festivals/components/SceneCap";
import { StringLights } from "@/features/festivals/components/StringLights";
import { AppMark } from "@/features/site-config/components/AppMark";

const TITLE = "Who are we making smile today?";
const CTA = "flex h-[54px] items-center justify-center rounded-control text-[17px] font-extrabold";

/** Android app home header: brand panel, or the festival's landscape while one is live. */
export function AppHeader(): React.JSX.Element {
  const festival = useActiveFestival();
  const scene = festival?.scene;
  if (scene) {
    const midnight = scene.effect === "fireworks";
    return (
      <header
        className="safe-top relative overflow-hidden text-white"
        style={{ background: festival.colors.heroFrom }}
      >
        {midnight ? (
          <MidnightBackdrop scene={scene} place="app" />
        ) : (
          <SceneBackdrop scene={scene} moonClass="right-6 top-[84px] h-8 w-8" />
        )}
        <StringLights effect={scene.effect} className="relative mt-2 h-[50px]" />
        <div
          className={`relative flex flex-col gap-4 px-5 ${midnight ? "pb-[226px]" : "pb-[122px]"}`}
        >
          <AppMark />
          <h1 className="max-w-[320px] font-display text-[30px] font-extrabold leading-[1.1]">
            {TITLE}
          </h1>
          <div className="relative mt-1">
            <SceneCap />
            <Link href="/build" className={`${CTA} bg-sunshine text-[#2B1B05]`}>
              Create a wish
            </Link>
          </div>
        </div>
        {midnight ? <Promenade compact /> : <Drift className="h-11" />}
      </header>
    );
  }
  return (
    <header className="safe-top relative overflow-hidden rounded-b-[28px] bg-brand text-white">
      <FestivalDecor />
      <div className="relative flex flex-col gap-4 px-5 pb-7 pt-6">
        <AppMark />
        <h1 className="font-display text-[30px] font-extrabold leading-[1.1]">{TITLE}</h1>
        <Link href="/build" className={`${CTA} bg-white text-brand-deep`}>
          Create a wish
        </Link>
      </div>
    </header>
  );
}
