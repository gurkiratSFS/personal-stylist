/** Timezone-aware scheduling helpers. Storage stays UTC. */

export type ReminderRecurrence = "none" | "daily" | "weekly";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Format a Date as YYYY-MM-DD in the given IANA timezone. */
export function calendarDateInTimezone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  if (!year || !month || !day) {
    return date.toISOString().slice(0, 10);
  }
  return `${year}-${month}-${day}`;
}

/** Local wall time → UTC ISO string. date = YYYY-MM-DD, time = HH:mm */
export function localWallTimeToUtcIso(
  date: string,
  time: string,
  timeZone: string,
): string {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (
    !year ||
    !month ||
    !day ||
    hour == null ||
    Number.isNaN(hour) ||
    minute == null ||
    Number.isNaN(minute)
  ) {
    throw new Error("Invalid date or time.");
  }

  // Guess UTC then adjust using timezone offset at that instant.
  let utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
  for (let i = 0; i < 3; i += 1) {
    const asLocal = wallPartsInTimezone(new Date(utcGuess), timeZone);
    const wanted = {
      year,
      month,
      day,
      hour,
      minute,
    };
    const deltaMinutes =
      (wanted.year - asLocal.year) * 525600 +
      (wanted.month - asLocal.month) * 43800 +
      (wanted.day - asLocal.day) * 1440 +
      (wanted.hour - asLocal.hour) * 60 +
      (wanted.minute - asLocal.minute);
    if (deltaMinutes === 0) break;
    utcGuess += deltaMinutes * 60_000;
  }
  return new Date(utcGuess).toISOString();
}

function wallPartsInTimezone(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

/** Inclusive start / exclusive end of "today" in timezone, as UTC Dates. */
export function todayBoundsUtc(now: Date, timeZone: string): {
  start: Date;
  end: Date;
  dateKey: string;
} {
  const dateKey = calendarDateInTimezone(now, timeZone);
  const startIso = localWallTimeToUtcIso(dateKey, "00:00", timeZone);
  const start = new Date(startIso);
  const next = addCalendarDays(dateKey, 1);
  const end = new Date(localWallTimeToUtcIso(next, "00:00", timeZone));
  return { start, end, dateKey };
}

export function addCalendarDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y!, m! - 1, d! + days));
  return `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`;
}

/** ISO week key like 2026-W50 in the given timezone. */
export function isoWeekKey(date: Date, timeZone: string): string {
  const dateKey = calendarDateInTimezone(date, timeZone);
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y!, m! - 1, d!));
  // Thursday-based ISO week
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(
    ((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7,
  );
  return `${utc.getUTCFullYear()}-W${pad(week)}`;
}

export function periodKeyForCadence(
  cadence: "daily" | "weekly" | "one_time",
  now: Date,
  timeZone: string,
): string {
  if (cadence === "one_time") return "once";
  if (cadence === "weekly") return isoWeekKey(now, timeZone);
  return calendarDateInTimezone(now, timeZone);
}

export function nextOccurrenceUtc(
  scheduledAt: Date,
  recurrence: ReminderRecurrence,
  timeZone: string,
): Date | null {
  if (recurrence === "none") return null;
  const wall = wallPartsInTimezone(scheduledAt, timeZone);
  const dateKey = `${wall.year}-${pad(wall.month)}-${pad(wall.day)}`;
  const time = `${pad(wall.hour)}:${pad(wall.minute)}`;
  const days = recurrence === "daily" ? 1 : 7;
  const nextDate = addCalendarDays(dateKey, days);
  return new Date(localWallTimeToUtcIso(nextDate, time, timeZone));
}
