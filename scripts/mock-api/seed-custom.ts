/** "Make your own" sample wishes that together show every look choice. */
export interface CustomSeed {
  slug: string;
  to: string;
  from: string;
  message: string;
  photo: boolean;
  theme: Record<string, unknown>;
}

const look = (
  occasionName: string,
  title: string,
  choices: Record<string, unknown>,
): Record<string, unknown> => ({
  occasionName,
  title,
  palette: "sunset",
  effect: "petals",
  font: "handwritten",
  opening: "envelope",
  sticker: "flower",
  ...choices,
});

export const CUSTOM_SEEDS: CustomSeed[] = [
  {
    // Saved before the new choices existed.
    slug: "farewell-old00001",
    to: "Priya",
    from: "Rahul",
    message: "Three years of late nights and bad coffee. Go and do great things!",
    photo: true,
    theme: look("Farewell", "We will miss you", {}),
  },
  {
    slug: "graduation-new00001",
    to: "Ananya",
    from: "Mum and Dad",
    message: "Four years, one cap. We are so proud of you.",
    photo: true,
    theme: look("Graduation", "You did it", {
      palette: "own",
      hue: 210,
      strength: 5,
      dark: true,
      effect: "confetti",
      amount: 5,
      font: "bold",
      titleSize: 4,
      pattern: "stars",
      photoShape: "circle",
      sticker: "cap",
      stickerSize: 4,
      stickerPlace: "three",
      closing: "best-wishes",
    }),
  },
  {
    slug: "housewarming-new00002",
    to: "Neha",
    from: "The Sharmas",
    message: "May this home be full of chai, laughter and friends who stay too late.",
    photo: true,
    theme: look("Housewarming", "Happy new home", {
      palette: "own",
      hue: 35,
      strength: 2,
      dark: false,
      effect: "sparkles",
      amount: 1,
      font: "friendly",
      align: "left",
      pattern: "rangoli",
      photoShape: "arch",
      sticker: "house",
      stickerPlace: "corners",
      closing: "own",
      closingText: "With warm hugs",
    }),
  },
  {
    slug: "birthday-new00003",
    to: "Kabir",
    from: "Sam",
    message: "Another lap around the sun. Cake first, questions later.",
    photo: true,
    theme: look("Birthday bash", "Make a wish", {
      palette: "sky",
      effect: "hearts",
      amount: 4,
      font: "modern",
      titleSize: 2,
      pattern: "dots",
      photoShape: "polaroid",
      opening: "tap",
      sticker: "cake",
      stickerSize: 2,
      closing: "good-luck",
    }),
  },
  {
    slug: "trip-new00004",
    to: "Sara",
    from: "Everyone at work",
    message: "Send photos. Bring snacks back. Do not check your email.",
    photo: false,
    theme: look("Trip", "Bon voyage", {
      palette: "forest",
      effect: "snow",
      amount: 2,
      font: "classic",
      align: "left",
      pattern: "stripes",
      sticker: "plane",
      stickerPlace: "three",
      closing: "yours-truly",
    }),
  },
  {
    slug: "diwali-new00005",
    to: "अनुराग",
    from: "परिवार",
    message: "रोशनी का यह त्योहार आपके घर खुशियाँ लाए।",
    photo: true,
    theme: look("दीवाली", "शुभ दीपावली", {
      palette: "midnight",
      effect: "sparkles",
      font: "friendly",
      pattern: "floral",
      photoShape: "arch",
      sticker: "diya",
      stickerSize: 5,
      closing: "own",
      closingText: "ढेर सारा प्यार",
    }),
  },
  {
    slug: "puppy-new00006",
    to: "Meera",
    from: "Dev",
    message: "Welcome home to the newest member of the family.",
    photo: true,
    theme: look("New puppy", "Four new paws", {
      palette: "lavender",
      effect: "none",
      font: "fancy",
      opening: "direct",
      sticker: "paw",
      stickerPlace: "corners",
      stickerSize: 5,
      closing: "none",
    }),
  },
  {
    // The longest case: it must still fit the story image.
    slug: "retirement-new00007",
    to: "Mr. Venkataraman Subramanian",
    from: "Your whole team",
    message:
      "Thirty years of patience, kindness and the sharpest red pen in the building. " +
      "You taught half of us how to write and the other half how to listen. " +
      "Come back for lunch, often, and tell us what the quiet life is like.",
    photo: true,
    theme: look("Retirement", "Thank you for thirty wonderful years now", {
      palette: "gold",
      effect: "confetti",
      amount: 5,
      font: "bold",
      titleSize: 5,
      photoShape: "arch",
      opening: "tap",
      sticker: "gift",
      stickerSize: 5,
      stickerPlace: "three",
    }),
  },
  {
    slug: "hydrate-new00008",
    to: "Rohan",
    from: "Coach",
    message: "Season done. Drink water, rest, and come back stronger.",
    photo: false,
    theme: look("Season end", "What a season", {
      palette: "stone",
      font: "modern",
      sticker: "bottle",
      stickerPlace: "corners",
      pattern: "dots",
    }),
  },
];
