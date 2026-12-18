/**
 * Date helpers that always work in the visitor's LOCAL time zone.
 *
 * The app stores dates as plain "YYYY-MM-DD" strings. Never build those strings with
 * `toISOString()`, which converts to UTC and shifts the date by one day for part of every
 * day in time zones such as Israel (UTC+2 / UTC+3).
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" for a Date, in local time. */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Today's date as "YYYY-MM-DD", in local time. */
export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
}

/** Parse "YYYY-MM-DD" as a local-time Date at midnight (never UTC). */
export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** Add whole days to a "YYYY-MM-DD" string. */
export function addDaysISO(s: string, days: number): string {
  const d = parseISODate(s);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Monday of the week containing the date, as "YYYY-MM-DD". */
export function weekStartISO(date: Date | string): string {
  const d = typeof date === "string" ? parseISODate(date) : new Date(date);
  const day = d.getDay(); // 0 Sun..6 Sat
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  return toISODate(d);
}

/** True when a slot that starts at `hour` on `date` has already started. */
export function isSlotInPast(date: string, hour: number, now: Date = new Date()): boolean {
  const start = parseISODate(date);
  start.setHours(hour, 0, 0, 0);
  return start.getTime() < now.getTime();
}

/** Sort key that orders bookings by date, then by hour (9 before 10). */
export function slotSortKey(date: string, hour: number): string {
  return `${date}T${pad(hour)}`;
}

/** Whole days from `a` to `b` ("YYYY-MM-DD"), ignoring daylight-saving shifts. */
export function daysBetween(a: string, b: string): number {
  const da = parseISODate(a);
  const db = parseISODate(b);
  return Math.round(
    (Date.UTC(db.getFullYear(), db.getMonth(), db.getDate()) -
      Date.UTC(da.getFullYear(), da.getMonth(), da.getDate())) /
      86400000,
  );
}
