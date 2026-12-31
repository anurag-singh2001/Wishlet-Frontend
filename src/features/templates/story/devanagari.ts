const DEVANAGARI = /[\u0900-\u0963\u0966-\u097F]/;
// Hindi letters with their full stops and joiners; everything else is drawn as normal text.
const RUNS = /[\u0900-\u097F\u200C\u200D]+|[^\u0900-\u097F\u200C\u200D]+/g;

export function hasDevanagari(text: string): boolean {
  return DEVANAGARI.test(text);
}

/** "मित्र! ❤️" as "मित्र" and "! ❤️": Hindi pieces apart from the rest. */
export function splitRuns(word: string): string[] {
  return word.match(RUNS) ?? [];
}
