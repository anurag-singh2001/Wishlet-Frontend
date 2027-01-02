import { samplePhoto } from "./sample-photo";
import { CUSTOM_SEEDS } from "./seed-custom";
import type { StoredWish } from "./state";

const DAY_MS = 86_400_000;

type Seed = [slug: string, templateId: string, occasion: string, to: string, message: string];

const SEEDS: Seed[] = [
  [
    "birthday-seed0001",
    "birthday-minimal",
    "birthday",
    "Priya",
    "Happy birthday! You make every day brighter.",
  ],
  [
    "anniversary-seed0002",
    "anniversary-elegant",
    "anniversary",
    "Meera",
    "Five years of us, and I'd choose you again.",
  ],
  ["sorry-seed0003", "sorry-sincere", "sorry", "Sara", "I'm truly sorry. Can we talk?"],
  [
    "thankyou-seed0004",
    "thank-you-botanical",
    "thank-you",
    "Mom",
    "Thank you for every late-night talk.",
  ],
  [
    "congratulations-seed0005",
    "congratulations-gold",
    "congratulations",
    "Kabir",
    "You did it! So proud of you.",
  ],
  ["diwali-seed0006", "diwali-diyas", "diwali", "Aisha", "May your year be full of light."],
  ["newyear-seed0007", "newyear-midnight", "newyear", "Rohan", "Here's to new adventures."],
];

/** Sample wishes owned by the mock user; each one's delete token is `seed-token`. */
export function seedWishes(): StoredWish[] {
  return [...templateWishes(), ...customWishes()];
}

function customWishes(): StoredWish[] {
  const photo = samplePhoto();
  return CUSTOM_SEEDS.map((seed, i) => ({
    id: `seed-custom-${i + 1}`,
    slug: seed.slug,
    templateId: "custom-canvas",
    occasion: "custom",
    content: {
      recipientName: seed.to,
      senderName: seed.from,
      message: seed.message,
      photos: seed.photo ? [photo] : [],
      audience: "one",
      theme: seed.theme,
    },
    // Older than the other samples, so those stay first in My wishes.
    createdAt: new Date(Date.now() - (SEEDS.length + i + 1) * 3_600_000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * DAY_MS).toISOString(),
    ownerId: "mock-user",
    deleteToken: "seed-token",
    viewCount: 0,
    reactions: new Map(),
  }));
}

function templateWishes(): StoredWish[] {
  return SEEDS.map(([slug, templateId, occasion, recipientName, message], i) => ({
    id: `seed-${i + 1}`,
    slug,
    templateId,
    occasion,
    content: { recipientName, senderName: "Arjun", message, photos: [], audience: "one" },
    createdAt: new Date(Date.now() - (i + 1) * 3_600_000).toISOString(),
    // The last one has no end date, as older wishes do.
    expiresAt: i === SEEDS.length - 1 ? null : new Date(Date.now() + 30 * DAY_MS).toISOString(),
    ownerId: "mock-user",
    deleteToken: "seed-token",
    viewCount: i * 3,
    reactions: new Map(i % 2 === 0 ? [["seed-voter", "heart"]] : []),
  }));
}
