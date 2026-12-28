import type { FestivalScene } from "../types";
import { FireworksCanvas } from "./FireworksCanvas";

// The clock tower is 130 units right of the landscape's centre and its dial 378 above the base.
// On phones the art is lifted so the dial clears the top of the demo phone in front of it.
const HERO_ART =
  "inset-0 max-md:bottom-[237px] bg-no-repeat bg-[length:auto_860px] bg-[position:calc(50%-124px)_bottom] md:bg-cover md:bg-bottom 2xl:bg-[position:50%_calc(100%+120px)]";
const APP_ART =
  "inset-0 bg-no-repeat bg-[length:max(100%,660px)_auto] bg-[position:calc(50%-20px)_bottom]";

// Fireworks keep to the open sky so they never run behind the words.
const HERO_SKY =
  "bottom-[575px] left-0 h-[215px] w-full md:bottom-auto md:left-[45%] md:top-[60px] md:h-[430px] md:w-[29%]";
const HERO_SKY_RIGHT = "right-0 top-[60px] h-[430px] w-[24%] max-md:hidden";
const APP_SKY = "bottom-[70px] left-0 h-[130px] w-full";

/** Midnight skyline and fireworks behind a festive header. Parent: `relative overflow-hidden`. */
export function MidnightBackdrop({
  scene,
  place,
  children,
}: {
  scene: FestivalScene;
  place: "hero" | "app";
  /** Extra layers between the landscape and the fireworks (e.g. a text scrim). */
  children?: React.ReactNode;
}): React.JSX.Element {
  const hero = place === "hero";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {hero && <div className="absolute inset-x-0 bottom-0 h-[238px] bg-[#0A1036] md:hidden" />}
      <div
        className={`absolute ${hero ? HERO_ART : APP_ART}`}
        style={{ backgroundImage: `url(${scene.landscape})` }}
      />
      {children}
      <FireworksCanvas bursts={3} className={hero ? HERO_SKY : APP_SKY} />
      {hero && <FireworksCanvas bursts={2} className={HERO_SKY_RIGHT} />}
    </div>
  );
}

/** Riverside crowd with sparklers, standing where the dark scene meets the page. */
export function Promenade({ compact = false }: { compact?: boolean }): React.JSX.Element {
  const size = compact ? "h-[96px]" : "h-[150px] md:h-[clamp(170px,14.58vw,210px)]";
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 ${size}`}>
      <div className="absolute inset-x-0 bottom-0 h-[13%] bg-ground" />
      <div className="absolute inset-0 bg-[url(/festive/newyear/crowd.svg)] bg-[length:auto_100%] bg-[position:44%_bottom] bg-repeat-x" />
    </div>
  );
}
