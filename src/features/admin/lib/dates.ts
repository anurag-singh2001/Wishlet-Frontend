/** Calendar dates are `YYYY-MM-DD` in India; nothing here depends on the browser's timezone. */
const DAY_MS = 86_400_000;
const INDIA_OFFSET_MS = (5 * 60 + 30) * 60_000;
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

export function indiaDate(at: Date): string {
  return new Date(at.getTime() + INDIA_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to`; 0 for the same date. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

function parts(date: string): { day: number; month: string; year: string } {
  const [year, month, day] = date.split("-");
  return { day: Number(day), month: MONTHS[Number(month) - 1] ?? "", year };
}

/** "3 Dec" */
export function shortDay(date: string): string {
  const { day, month } = parts(date);
  return `${day} ${month.slice(0, 3)}`;
}

/** "3 December" */
export function longDay(date: string): string {
  const { day, month } = parts(date);
  return `${day} ${month}`;
}

/** "3 December 2026" */
export function fullDay(date: string): string {
  return `${longDay(date)} ${parts(date).year}`;
}

/** "9 pm", for an hour from 0 to 23. */
export function hourLabel(hour: number): string {
  return `${hour % 12 || 12} ${hour % 24 < 12 ? "am" : "pm"}`;
}

const plural = (n: number, unit: string): string => `${n} ${unit}${n === 1 ? "" : "s"} left`;

/** How long until a wish closes. */
export function timeLeft(expiresAt: string | null, now: number): string {
  if (expiresAt === null) return "No end date";
  const ms = Date.parse(expiresAt) - now;
  if (Number.isNaN(ms)) return "Unknown";
  if (ms <= 0) return "Closed";
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 1) return "Less than 1 hour left";
  return hours < 48 ? plural(hours, "hour") : plural(Math.floor(hours / 24), "day");
}

/** Days a festival still has, counting its end date; null when there is no end or it passed. */
export function festivalDaysLeft(end: string | null, today: string): string | null {
  if (!end) return null;
  const days = daysBetween(today, end);
  if (days < 0) return null;
  return days === 0 ? "Last day" : plural(days, "day");
}
