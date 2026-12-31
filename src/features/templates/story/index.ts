import type React from "react";
import { AnniversaryCinematicStory } from "./anniversary-cinematic";
import { AnniversaryElegantStory } from "./anniversary-elegant";
import { BirthdayMinimalStory } from "./birthday-minimal";
import { BirthdayNeonStory } from "./birthday-neon";
import { ChristmasSnowglobeStory } from "./christmas-snowglobe";
import { CongratulationsCelebrationStory } from "./congratulations-celebration";
import { CongratulationsGoldStory } from "./congratulations-gold";
import { CustomCanvasStory } from "./custom-canvas";
import { DiwaliDiyasStory } from "./diwali-diyas";
import { NewYearMidnightStory } from "./newyear-midnight";
import { OccasionStory } from "./OccasionStory";
import { SorryRainToSunStory } from "./sorry-rain-to-sun";
import { SorrySincereStory } from "./sorry-sincere";
import { ThankYouBotanicalStory } from "./thank-you-botanical";
import { ThankYouSimpleStory } from "./thank-you-simple";
import type { StoryCardProps } from "./types";

export type { StoryCardProps };

type StoryCard = (props: StoryCardProps) => React.ReactElement;

export const storyCards: Record<string, StoryCard> = {
  "birthday-minimal": BirthdayMinimalStory,
  "anniversary-elegant": AnniversaryElegantStory,
  "thank-you-simple": ThankYouSimpleStory,
  "congratulations-celebration": CongratulationsCelebrationStory,
  "sorry-sincere": SorrySincereStory,
  "birthday-neon": BirthdayNeonStory,
  "anniversary-cinematic": AnniversaryCinematicStory,
  "thank-you-botanical": ThankYouBotanicalStory,
  "congratulations-gold": CongratulationsGoldStory,
  "sorry-rain-to-sun": SorryRainToSunStory,
  "diwali-diyas": DiwaliDiyasStory,
  "christmas-snowglobe": ChristmasSnowglobeStory,
  "newyear-midnight": NewYearMidnightStory,
  "custom-canvas": CustomCanvasStory,
};

export function getStoryCard(templateId: string): StoryCard {
  return storyCards[templateId] ?? OccasionStory;
}
