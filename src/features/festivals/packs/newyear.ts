import type { FestivalPack } from "../types";

// Server-safe data only: no components, so the root layout can import it.
export const NEW_YEAR: FestivalPack = {
  id: "newyear",
  name: "New Year",
  colors: {
    brand: "#26307F",
    accent: "#F2C75C",
    ground: "#FCF7EA",
    statusBar: "#070B22",
    heroFrom: "#070B22",
    heroTo: "#1B2465",
  },
  hero: {
    eyebrow: "Happy New Year",
    headline: "Start their year with a sparkle.",
    subtitle:
      "Pick a sparkling design, add your hopes for their year and a photo, and send one private link. Ready in about a minute.",
    ctaLabel: "Send a New Year wish",
  },
  scene: {
    landscape: "/festive/newyear/scene.svg",
    treeline: "/festive/newyear/skyline.svg",
    footer: "#0B1030",
    softText: "#F5EBD2",
    feature: "/festive/newyear/feature.svg",
    effect: "fireworks",
  },
  bannerText: "Happy New Year! 🎆 Start someone's year with a sparkling wish.",
  appIconAlias: "Newyear",
  favicon: "/festive/newyear.svg",
  defaultDates: { 2027: "2027-01-01", 2028: "2028-01-01" },
};
