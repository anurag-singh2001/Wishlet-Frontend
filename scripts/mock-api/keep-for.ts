import { HttpError } from "./http";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const MAX_WISH_DAYS = 90;
const ZONED = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

const refuse = (message: string): HttpError => new HttpError(400, "VALIDATION_ERROR", message);

/** When a wish ends, with the same rules as the backend. Without `keepFor`: 24 hours. */
export function resolveExpiresAt(keepFor: unknown, now: number = Date.now()): string {
  if (keepFor === undefined) return new Date(now + 24 * HOUR).toISOString();
  const shape = "keepFor must be { days: 1 | 7 | 30 } or { until: <ISO date-time> }, not both.";
  if (typeof keepFor !== "object" || keepFor === null || Array.isArray(keepFor)) {
    throw refuse(shape);
  }
  const keys = Object.keys(keepFor);
  if (keys.length !== 1) throw refuse(shape);
  const { days, until } = keepFor as Record<string, unknown>;
  if (keys[0] === "days") {
    if (days !== 1 && days !== 7 && days !== 30) {
      throw refuse("keepFor.days must be the number 1, 7 or 30.");
    }
    return new Date(now + days * DAY).toISOString();
  }
  if (keys[0] !== "until") throw refuse(shape);
  const time = typeof until === "string" && ZONED.test(until) ? Date.parse(until) : NaN;
  if (Number.isNaN(time)) throw refuse("keepFor.until must be an ISO date-time with a time zone.");
  if (time < now + HOUR || time > now + (MAX_WISH_DAYS + 1) * DAY) {
    throw refuse(`keepFor.until must be at least 1 hour and at most ${MAX_WISH_DAYS} days ahead.`);
  }
  return new Date(time).toISOString();
}
