export interface FestivalColors {
  /** Primary brand colour (buttons, header). */
  brand: string;
  /** Accent (marigold / gold highlights). */
  accent: string;
  /** Page background; kept light enough for the standard dark ink. */
  ground: string;
  /** Android status bar colour. */
  statusBar: string;
  /** Dark hero panel gradient, start and end. */
  heroFrom: string;
  heroTo: string;
}

/**
 * Illustrated "scene" look. A pack with one gets the full themed site (landscape hero, feature
 * card, themed steps, gift band, footer, app home); packs without keep the simpler decor panel.
 */
export interface FestivalScene {
  /** Wide landscape, bottom-anchored behind the hero and the app home header. */
  landscape: string;
  /** Decorative strip that ends the page; its base colour is `footer`. */
  treeline: string;
  footer: string;
  /** Small text on the dark hero and footer. */
  softText: string;
  /** Hero object of the festival, shown on its occasion card (360x440 art). */
  feature: string;
  /** Moving sky, plus what settles on buttons and cards: snow caps or confetti. */
  effect: "snow" | "fireworks";
}

export interface FestivalPack {
  id: string;
  name: string;
  colors: FestivalColors;
  hero: { eyebrow: string; headline: string; subtitle: string; ctaLabel: string };
  scene?: FestivalScene;
  /** Shown when the admin has no banner of their own. */
  bannerText: string;
  /** Launcher icon alias name (used by the Android app in Phase 3). */
  appIconAlias: string;
  /** Public path of the festive favicon. */
  favicon: string;
  /** Festival date by year, ISO yyyy-mm-dd. */
  defaultDates: Record<number, string>;
}
