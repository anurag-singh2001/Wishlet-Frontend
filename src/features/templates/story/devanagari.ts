const DEVANAGARI = /[\u0900-\u0963\u0966-\u097F]/;
// Hindi letters with their full stops. Joiners can continue a piece but not start one, because
// emoji such as families use them too.
const RUNS = /[\u0900-\u097F][\u0900-\u097F\u200C\u200D]*|[^\u0900-\u097F]+/g;

export function hasDevanagari(text: string): boolean {
  return DEVANAGARI.test(text);
}

/** "मित्र! ❤️" as "मित्र" and "! ❤️": Hindi pieces apart from the rest. */
export function splitRuns(word: string): string[] {
  return word.match(RUNS) ?? [];
}
