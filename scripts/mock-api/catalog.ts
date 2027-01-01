/** Mirrors ../backend/src/config/catalog.ts, plus `custom` / `custom-canvas`. */
export interface MockTemplate {
  id: string;
  name: string;
  occasion: string;
  description: string;
}

export interface MockOccasion {
  id: string;
  label: string;
  tint: string;
  kind: "core" | "festival";
}

export const FESTIVALS = ["diwali", "christmas", "newyear"] as const;
export type FestivalId = (typeof FESTIVALS)[number];

const template = (
  id: string,
  name: string,
  occasion: string,
  description: string,
): MockTemplate => ({ id, name, occasion, description });

export const TEMPLATES: MockTemplate[] = [
  template(
    "birthday-minimal",
    "Birthday Minimal",
    "birthday",
    "A clean, elegant birthday template with subtle animations.",
  ),
  template(
    "anniversary-elegant",
    "Elegant Anniversary",
    "anniversary",
    "An elegant template for celebrating anniversaries.",
  ),
  template(
    "thank-you-simple",
    "Simple Thank You",
    "thank-you",
    "A simple and heartfelt thank you template.",
  ),
  template(
    "congratulations-celebration",
    "Celebration",
    "congratulations",
    "A celebratory template for achievements and milestones.",
  ),
  template(
    "sorry-sincere",
    "Sincere Apology",
    "sorry",
    "A thoughtful and sincere apology template.",
  ),
  template(
    "birthday-neon",
    "Neon Party",
    "birthday",
    "Dark glow-in-the-night birthday card with neon type and pop-able balloons.",
  ),
  template(
    "anniversary-cinematic",
    "Cinematic",
    "anniversary",
    "A film-style anniversary with a slow Ken Burns photo, grain and a letterbox reveal.",
  ),
  template(
    "thank-you-botanical",
    "Botanical Thank You",
    "thank-you",
    "Hand-drawn vines and flowers bloom around a handwritten thank-you.",
  ),
  template(
    "congratulations-gold",
    "Black & Gold",
    "congratulations",
    "Luxe gold type, light rays and a golden confetti burst.",
  ),
  template(
    "sorry-rain-to-sun",
    "Rain to Sunshine",
    "sorry",
    "Soft rain clears into a warm sunrise as your apology appears.",
  ),
  template(
    "diwali-diyas",
    "Festival of Lights",
    "diwali",
    "Glowing diyas, a blooming rangoli and soft fireworks in a night sky.",
  ),
  template(
    "christmas-snowglobe",
    "Snow Globe",
    "christmas",
    "A twinkling snow globe, falling snow and a little pine under the stars.",
  ),
  template(
    "newyear-midnight",
    "Midnight Sparkle",
    "newyear",
    "A golden year that pops in under fireworks and rising champagne bubbles.",
  ),
  template(
    "custom-canvas",
    "Make your own",
    "custom",
    "Your own heading, colours and effects for any occasion.",
  ),
];

const occasion = (
  id: string,
  label: string,
  tint: string,
  kind: MockOccasion["kind"] = "core",
): MockOccasion => ({ id, label, tint, kind });

export const OCCASIONS: MockOccasion[] = [
  occasion("diwali", "Diwali", "#FFF0D6", "festival"),
  occasion("christmas", "Christmas", "#FBE7EA", "festival"),
  occasion("newyear", "New Year", "#ECEBFA", "festival"),
  occasion("birthday", "Birthday", "#FFF1EC"),
  occasion("anniversary", "Anniversary", "#FDEBF3"),
  occasion("thank-you", "Thank you", "#EAF7EF"),
  occasion("congratulations", "Congratulations", "#FFF6DC"),
  occasion("sorry", "Sorry", "#ECEFFB"),
  occasion("custom", "Make your own", "#F3EEFF"),
];
