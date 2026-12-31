"use client";

import { CUSTOM_OCCASION } from "@/features/templates/custom/theme";
import { templateRegistry } from "@/features/templates/registry";
import { useActiveFestival } from "@/features/festivals/components/FestivalProvider";
import { useSiteConfig } from "@/features/site-config/hooks/use-site-config";
import { LANDING_OCCASIONS, type LandingOccasion } from "../lib/occasion-icons";
import { FeaturedOccasion } from "./FeaturedOccasion";
import { OccasionCard } from "./OccasionCard";

export function Occasions(): React.JSX.Element {
  const config = useSiteConfig();
  const festival = useActiveFestival();
  // Config decides which occasions show and in what order; icons stay local.
  const visible = config.occasions
    .map((c) => {
      const local = LANDING_OCCASIONS.find((o) => o.id === c.id);
      return local ? { ...local, label: c.label || local.label } : null;
    })
    .filter((o): o is LandingOccasion => o !== null)
    // The active festival goes first, "Make your own" last.
    .sort(
      (a, b) =>
        Number(b.id === festival?.id) - Number(a.id === festival?.id) ||
        Number(a.id === CUSTOM_OCCASION) - Number(b.id === CUSTOM_OCCASION),
    );
  const designCount = (id: string): number =>
    config.templates.filter((t) => t.occasion === id && templateRegistry[t.id]).length;

  // An illustrated festival gets its own large card beside the rest.
  const scene = festival?.scene;
  const featured = scene ? visible.find((o) => o.id === festival.id) : undefined;
  const cards = featured ? visible.filter((o) => o !== featured) : visible;
  const lastWide = cards.length % 2 === 1 ? cards.length - 1 : -1;
  return (
    <section
      id="occasions"
      className="mx-auto flex max-w-[1200px] scroll-mt-4 flex-col gap-4 px-5 py-6 md:gap-7 md:px-8 md:pb-20 md:pt-10"
    >
      <h2 className="font-display text-[28px] font-extrabold md:text-[40px] md:tracking-[-0.02em]">
        What&apos;s the occasion?
      </h2>
      <div
        className={
          featured ? "grid gap-6 pt-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)]" : undefined
        }
      >
        {featured && scene && (
          <FeaturedOccasion
            id={featured.id}
            label={featured.label}
            image={scene.feature}
            effect={scene.effect}
            count={designCount(featured.id)}
          />
        )}
        <ul
          className={`grid grid-cols-2 gap-3 md:gap-4 ${
            featured ? "gap-y-5 md:gap-y-6 lg:grid-cols-3" : "md:grid-cols-3 lg:grid-cols-6"
          }`}
        >
          {cards.map((o, i) => (
            <li
              key={o.id}
              className={`min-w-0 ${i === lastWide ? `col-span-2 ${featured ? "lg:col-span-1" : "md:col-span-1"}` : ""}`}
            >
              <OccasionCard occasion={o} count={designCount(o.id)} index={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
