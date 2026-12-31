// A consonant (with its optional nukta) followed by the short-i vowel sign.
const SHORT_I_AFTER_CONSONANT = /([\u0915-\u0939\u0958-\u095F]\u093C?)\u093F/g;

/**
 * Satori draws Devanagari letter by letter, with no shaping, so the short-i sign (typed after its
 * consonant, written before it) would land on the next letter. Puts it in drawing order.
 */
export function forSatori(text: string): string {
  return text.replace(SHORT_I_AFTER_CONSONANT, "\u093F$1");
}
