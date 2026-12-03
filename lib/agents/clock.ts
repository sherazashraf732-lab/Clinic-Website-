/**
 * Timezone-aware clock maths for the agents.
 *
 * Everything here is pure and dependency-free so it can be unit tested at DST
 * boundaries and quiet-hour edges. The clinic's timezone always comes from
 * clinics.timezone (America/Chicago for the demo).
 */

export const DEFAULT_TZ = "America/Chicago";

const partsCache = new Map<string, Intl.DateTimeFormat>();

function formatter(tz: string): Intl.DateTimeFormat {
  const cached = partsCache.get(tz);
  if (cached) return cached;
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    weekday: "short",
  });
  partsCache.set(tz, fmt);
  return fmt;
}

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
  dateKey: string;
}

export function zonedParts(date: Date, tz = DEFAULT_TZ): ZonedParts {
  const parts = formatter(tz).formatToParts(date);
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? "0";
  const year = Number(get("year"));
  const month = Number(get("month"));
  const day = Number(get("day"));
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  const second = Number(get("second"));
  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    weekday: WEEKDAY_INDEX[get("weekday")] ?? 0,
    dateKey: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

/** Offset in ms between wall-clock time in `tz` and UTC at this instant. */
export function tzOffsetMs(date: Date, tz = DEFAULT_TZ): number {
  const p = zonedParts(date, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Build the UTC instant for a wall-clock time on a local date (YYYY-MM-DD). */
export function atLocalTime(dateKey: string, minutesFromMidnight: number, tz = DEFAULT_TZ): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const hour = Math.floor(minutesFromMidnight / 60);
  const minute = minutesFromMidnight % 60;
  let guess = Date.UTC(y, m - 1, d, hour, minute, 0, 0);
  for (let i = 0; i < 3; i += 1) {
    const offset = tzOffsetMs(new Date(guess), tz);
    const next = Date.UTC(y, m - 1, d, hour, minute, 0, 0) - offset;
    if (next === guess) break;
    guess = next;
  }
  return new Date(guess);
}

export function parseTime(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function formatClock(date: Date, tz = DEFAULT_TZ): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatDateLong(date: Date, tz = DEFAULT_TZ): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function dateKey(date: Date, tz = DEFAULT_TZ): string {
  return zonedParts(date, tz).dateKey;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

export function startOfDay(date: Date, tz = DEFAULT_TZ): Date {
  return atLocalTime(dateKey(date, tz), 0, tz);
}

export function endOfDay(date: Date, tz = DEFAULT_TZ): Date {
  return atLocalTime(dateKey(date, tz), 24 * 60, tz);
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86_400_000);
}

export function isWeekend(date: Date, tz = DEFAULT_TZ): boolean {
  const wd = zonedParts(date, tz).weekday;
  return wd === 0 || wd === 6;
}

/** Add business days (Mon–Fri) in clinic time. */
export function addBusinessDays(date: Date, days: number, tz = DEFAULT_TZ): Date {
  let remaining = days;
  let cursor = date;
  while (remaining > 0) {
    cursor = addDays(cursor, 1);
    if (!isWeekend(cursor, tz)) remaining -= 1;
  }
  return cursor;
}

export function businessDaysSince(from: Date, to: Date, tz = DEFAULT_TZ): number {
  if (to <= from) return 0;
  let count = 0;
  let cursor = startOfDay(from, tz);
  const end = startOfDay(to, tz);
  while (cursor < end) {
    cursor = addDays(cursor, 1);
    if (!isWeekend(cursor, tz)) count += 1;
  }
  return count;
}

/** TCPA quiet hours: no outbound messages 9 PM–8 AM clinic time. */
export function isQuietHours(date: Date, tz = DEFAULT_TZ): boolean {
  const { hour } = zonedParts(date, tz);
  return hour >= 21 || hour < 8;
}

/** Next allowed send time: the moment itself, or 8:00 AM the next clinic day. */
export function nextSendableMoment(date: Date, tz = DEFAULT_TZ): Date {
  if (!isQuietHours(date, tz)) return date;
  let cursor = startOfDay(date, tz);
  if (zonedParts(date, tz).hour >= 21) cursor = addDays(cursor, 1);
  return atLocalTime(dateKey(cursor, tz), 8 * 60, tz);
}

export function minutesBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 60_000);
}

/**
 * Weekday/hour buckets for the no-show pattern report, in clinic time.
 * Monday 8 AM visits land in { weekday: 1, hour: 8 }.
 */
export function weekdayHour(date: Date, tz = DEFAULT_TZ): { weekday: number; hour: number } {
  const p = zonedParts(date, tz);
  return { weekday: p.weekday, hour: p.hour };
}

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
