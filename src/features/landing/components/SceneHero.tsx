import { Button } from "@/components/ui";
import { Drift, SceneBackdrop } from "@/features/festivals/components/SceneBackdrop";
import { MidnightBackdrop, Promenade } from "@/features/festivals/components/MidnightBackdrop";
import { SceneCap } from "@/features/festivals/components/SceneCap";
import type { FestivalPack, FestivalScene } from "@/features/festivals/types";
import { PlantedPhone } from "./PlantedPhone";

// Keeps the copy readable where the landscape rises behind it on wide screens.
const SCRIM = "absolute inset-0 hidden md:block";
const SCRIMS = {
  snow: `${SCRIM} bg-[linear-gradient(90deg,rgba(7,26,28,0.72)_0,rgba(7,26,28,0.5)_34%,transparent_52%)] [mask-image:linear-gradient(#000_58%,transparent_76%)]`,
  fireworks: `${SCRIM} bg-[linear-gradient(90deg,rgba(7,11,34,0.92)_0,rgba(7,11,34,0.88)_42%,transparent_53%)] [mask-image:linear-gradient(#000_62%,transparent_80%)]`,
} as const;

/** Full-width festive landscape hero. The landing header sits on top of its sky. */
export function SceneHero({
  pack,
  scene,
}: {
  pack: FestivalPack;
  scene: FestivalScene;
}): React.JSX.Element {
  const { hero, colors } = pack;
  const midnight = scene.effect === "fireworks";
  const scrim = <div className={SCRIMS[scene.effect]} />;
  return (
    <section
      className="relative overflow-hidden text-white"
      style={{ background: colors.heroFrom }}
    >
      {midnight ? (
        <MidnightBackdrop scene={scene} place="hero">
          {scrim}
        </MidnightBackdrop>
      ) : (
        <SceneBackdrop
          scene={scene}
          moonClass="max-[359px]:hidden right-1 top-[204px] h-[52px] w-[52px] md:left-[58%] md:right-auto md:top-[170px] md:h-[72px] md:w-[72px]"
        >
          {scrim}
        </SceneBackdrop>
      )}
      <div
        className={`relative mx-auto flex max-w-[1200px] flex-col items-center px-5 pt-[148px] md:flex-row md:items-start md:justify-between md:gap-10 md:px-8 md:pt-[204px] ${
          midnight ? "gap-[190px]" : "gap-9"
        }`}
      >
        <div className="flex w-full flex-col md:max-w-[590px] md:pt-9">
          <h1 className="font-display text-[44px] font-extrabold leading-[1.03] tracking-[-0.03em] lg:text-[68px]">
            {hero.headline}
          </h1>
          <p
            className="mb-7 mt-5 max-w-[500px] text-[17px] leading-[1.55] md:text-[19px]"
            style={{ color: scene.softText }}
          >
            {hero.subtitle}
          </p>
          <span className="relative self-start">
            <SceneCap />
            <Button
              href={`/build?occasion=${pack.id}`}
              size="lg"
              className="whitespace-nowrap bg-sunshine px-6 text-[17px] font-extrabold text-[#2B1B05] hover:bg-sunshine hover:brightness-105 active:bg-sunshine"
            >
              {hero.ctaLabel}
            </Button>
          </span>
          <p className="mt-3 text-sm" style={{ color: scene.softText }}>
            You choose how long it stays, up to 90 days
          </p>
        </div>
        <PlantedPhone festivalId={pack.id} />
      </div>
      {midnight ? <Promenade /> : <Drift className="h-[72px] md:h-24" />}
    </section>
  );
}
