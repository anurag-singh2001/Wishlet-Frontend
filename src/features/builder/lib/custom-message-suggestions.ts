import { quickChoiceId } from "./custom-wish";
import type { MessageSuggestion } from "./message-suggestions";

/** Keyed by quick choice id. */
const CUSTOM_SUGGESTIONS: Record<string, MessageSuggestion[]> = {
  farewell: [
    {
      id: "custom-farewell-1",
      style: "Heartfelt",
      text: "It won't be the same without you. Thank you for all the help, the laughs and the good advice. I wish you every success in what comes next.",
    },
    {
      id: "custom-farewell-2",
      style: "Short & sweet",
      text: "All the best for your new chapter. You will be missed!",
    },
    {
      id: "custom-farewell-3",
      style: "Cheerful",
      text: "Off you go to new adventures! Save us a few stories, and remember to come back and visit.",
    },
    {
      id: "custom-farewell-4",
      style: "Warm",
      text: "Goodbyes are never easy, but I'm so happy for you. Here's to everything we shared and everything waiting for you.",
    },
  ],
  wedding: [
    {
      id: "custom-wedding-1",
      style: "Heartfelt",
      text: "Congratulations on your wedding! May your life together be full of love, patience and plenty of happy ordinary days.",
    },
    {
      id: "custom-wedding-2",
      style: "Short & sweet",
      text: "Wishing you both a lifetime of love and laughter. Congratulations!",
    },
    {
      id: "custom-wedding-3",
      style: "Cheerful",
      text: "What a day to celebrate! Dance a lot, eat well and enjoy every single moment of it.",
    },
    {
      id: "custom-wedding-4",
      style: "Funny",
      text: "Congratulations! May your love grow every year and your arguments about the thermostat stay short.",
    },
  ],
  "baby-shower": [
    {
      id: "custom-baby-shower-1",
      style: "Heartfelt",
      text: "So happy for you! May your little one arrive healthy and fill your home with joy. You are going to be wonderful at this.",
    },
    {
      id: "custom-baby-shower-2",
      style: "Short & sweet",
      text: "A tiny new love is on the way. Congratulations!",
    },
    {
      id: "custom-baby-shower-3",
      style: "Cheerful",
      text: "Time to celebrate the newest little star! Wishing you giggles, cuddles and at least a bit of sleep.",
    },
    {
      id: "custom-baby-shower-4",
      style: "Funny",
      text: "Congratulations! Enjoy your last quiet cup of tea, because someone very small is about to take charge.",
    },
  ],
  holi: [
    {
      id: "custom-holi-1",
      style: "Warm",
      text: "Happy Holi! May your days be as bright as the colours and as sweet as the gujiya.",
    },
    {
      id: "custom-holi-2",
      style: "Short & sweet",
      text: "Wishing you a colourful and joyful Holi!",
    },
    {
      id: "custom-holi-3",
      style: "Heartfelt",
      text: "This Holi, I hope old worries wash away and new colour comes into your life. So glad to have you in mine.",
    },
    {
      id: "custom-holi-4",
      style: "Funny",
      text: "Happy Holi! Wear your oldest clothes, because nobody is safe from the colour today.",
    },
  ],
  housewarming: [
    {
      id: "custom-housewarming-1",
      style: "Warm",
      text: "Congratulations on your new home! May it always be full of warmth, good food and happy visitors.",
    },
    {
      id: "custom-housewarming-2",
      style: "Short & sweet",
      text: "Happy new home! Wishing you many lovely memories there.",
    },
    {
      id: "custom-housewarming-3",
      style: "Heartfelt",
      text: "A home is where life happens. I hope yours brings you peace, comfort and lots of reasons to smile.",
    },
    {
      id: "custom-housewarming-4",
      style: "Funny",
      text: "Congratulations on the new place! I'll bring the snacks, you find the box with the cups.",
    },
  ],
  "just-because": [
    {
      id: "custom-just-because-1",
      style: "Warm",
      text: "No special reason today. I just wanted you to know I'm thinking of you.",
    },
    {
      id: "custom-just-because-2",
      style: "Short & sweet",
      text: "Sending you a little smile for your day.",
    },
    {
      id: "custom-just-because-3",
      style: "Heartfelt",
      text: "Some people make life better just by being in it. You are one of them, and I don't say it often enough.",
    },
    {
      id: "custom-just-because-4",
      style: "Cheerful",
      text: "Surprise! This is your sign to take a break, have something tasty and enjoy your day.",
    },
  ],
};

/** Undefined for typed occasions, which use the general ideas. */
export function customSuggestions(occasionName: string): MessageSuggestion[] | undefined {
  return CUSTOM_SUGGESTIONS[quickChoiceId(occasionName)];
}
