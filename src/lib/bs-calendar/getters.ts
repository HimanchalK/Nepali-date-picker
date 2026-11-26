// src/lib/bs-calendar/getters.ts

import bsMonthDaysRaw from "./data/bs-month-days.json";
import { BSMonthIndex, BSYear, BSDate } from "./types";

const bsMonthDays = bsMonthDaysRaw as Record<string, number[]>;

const MS_PER_DAY = 86_400_000;

/** Sorted list of BS years present in the dataset. */
const YEARS: BSYear[] = Object.keys(bsMonthDays)
  .map(Number)
  .sort((a, b) => a - b);

const FIRST_YEAR = YEARS[0];

/**
 * YEAR_OFFSETS[i] = number of days from 1 Baishakh FIRST_YEAR to
 * 1 Baishakh (FIRST_YEAR + i). Has one extra trailing entry holding the
 * total number of days covered by the dataset.
 */
const YEAR_OFFSETS: number[] = (() => {
  const offsets = [0];
  for (let i = 0; i < YEARS.length; i++) {
    if (YEARS[i] !== FIRST_YEAR + i) {
      throw new Error(`bs-month-days.json has a gap before BS year ${YEARS[i]}`);
    }
    const months = bsMonthDays[String(YEARS[i])];
    if (!Array.isArray(months) || months.length !== 12) {
      throw new Error(`bs-month-days.json: BS year ${YEARS[i]} must have 12 months`);
    }
    offsets.push(offsets[i] + months.reduce((a, b) => a + b, 0));
  }
  return offsets;
})();

const TOTAL_DAYS = YEAR_OFFSETS[YEAR_OFFSETS.length - 1];

// Known anchor: 1 Baishakh 2081 BS = 13 April 2024 AD (a Saturday).
const ANCHOR_BS_YEAR = 2081;
const ANCHOR_AD_UTC_DAY = Date.UTC(2024, 3, 13) / MS_PER_DAY;
const ANCHOR_DAY_OF_WEEK = 6;

/** UTC day number (days since 1970-01-01) of 1 Baishakh FIRST_YEAR. */
const EPOCH_UTC_DAY = ANCHOR_AD_UTC_DAY - YEAR_OFFSETS[ANCHOR_BS_YEAR - FIRST_YEAR];

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function monthsOf(year: number): number[] | undefined {
  return Number.isInteger(year) ? bsMonthDays[String(year)] : undefined;
}

/** True when the date exists in the dataset (integers, month 0-11, day in range). */
function isConvertible(date: BSDate | null | undefined): date is BSDate {
  if (!date || typeof date !== "object") return false;
  const months = monthsOf(date.year);
  if (!months) return false;
  if (!Number.isInteger(date.month) || date.month < 0 || date.month > 11) return false;
  return Number.isInteger(date.day) && date.day >= 1 && date.day <= months[date.month];
}

/** Days from 1 Baishakh FIRST_YEAR to the given (valid) BS date. */
function toOrdinal(date: BSDate): number {
  const months = bsMonthDays[String(date.year)];
  let days = YEAR_OFFSETS[date.year - FIRST_YEAR];
  for (let m = 0; m < date.month; m++) days += months[m];
  return days + date.day - 1;
}

/** Inverse of toOrdinal. Returns null outside the dataset. */
function fromOrdinal(ordinal: number): BSDate | null {
  if (!Number.isInteger(ordinal) || ordinal < 0 || ordinal >= TOTAL_DAYS) return null;

  // Binary search for the year whose range contains the ordinal.
  let lo = 0;
  let hi = YEARS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (YEAR_OFFSETS[mid] <= ordinal) lo = mid;
    else hi = mid - 1;
  }

  const year = FIRST_YEAR + lo;
  const months = bsMonthDays[String(year)];
  let rest = ordinal - YEAR_OFFSETS[lo];
  let month = 0;
  while (rest >= months[month]) {
    rest -= months[month];
    month++;
  }
  return { year, month, day: rest + 1 };
}

/** Calendar-day number of the Date's local Y/M/D (immune to DST and offsets). */
function localUtcDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
}

/** Calendar-day number of the Date's Y/M/D as seen in an IANA time zone. */
function zonedUtcDay(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day")) / MS_PER_DAY;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface TodayOptions {
  /**
   * IANA time zone used to decide what "today" is, e.g. "Asia/Kathmandu".
   * Defaults to the runtime's local time zone.
   */
  timeZone?: string;
}

/**
 * Returns today's date in BS, or null if today is outside the supported range.
 */
export function getTodayBSDate(options: TodayOptions = {}): BSDate | null {
  const now = new Date();
  const utcDay = options.timeZone ? zonedUtcDay(now, options.timeZone) : localUtcDay(now);
  return fromOrdinal(utcDay - EPOCH_UTC_DAY);
}

/**
 * Converts an AD date to BS.
 *
 * Uses the Date's *local* calendar day (getFullYear/getMonth/getDate); the
 * time of day is ignored. Returns null for invalid Dates or dates outside the
 * supported range (see getSupportedADRange).
 */
export function convertADToBS(adDate: Date): BSDate | null {
  if (!(adDate instanceof Date) || Number.isNaN(adDate.getTime())) return null;
  return fromOrdinal(localUtcDay(adDate) - EPOCH_UTC_DAY);
}

/**
 * Converts a BS date to an AD Date at local midnight.
 * Returns null if the BS date is invalid or outside the supported range.
 *
 * Note: if that AD day never existed in the runtime's time zone (e.g.
 * Pacific/Kiritimati skipped 31 Dec 1994), the JS Date rolls over to the next day.
 */
export function convertBSToAD(bsDate: BSDate): Date | null {
  if (!isConvertible(bsDate)) return null;
  const utc = new Date((EPOCH_UTC_DAY + toOrdinal(bsDate)) * MS_PER_DAY);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}

/**
 * Adds (or subtracts, for negative n) whole days to a BS date.
 * Returns null if the input is invalid or the result leaves the supported range.
 */
export function addBSDays(date: BSDate, days: number): BSDate | null {
  if (!isConvertible(date) || !Number.isInteger(days)) return null;
  return fromOrdinal(toOrdinal(date) + days);
}

/** Supported BS range: first and last day in the dataset. */
export function getSupportedBSRange(): { min: BSDate; max: BSDate } {
  return {
    min: { year: FIRST_YEAR, month: 0, day: 1 },
    max: fromOrdinal(TOTAL_DAYS - 1) as BSDate,
  };
}

/** Supported AD range (local-midnight Dates) matching getSupportedBSRange. */
export function getSupportedADRange(): { min: Date; max: Date } {
  const { min, max } = getSupportedBSRange();
  return { min: convertBSToAD(min) as Date, max: convertBSToAD(max) as Date };
}

export function doesBSYearExist(year: BSYear): boolean {
  return monthsOf(year) !== undefined;
}

/** Number of days in a BS month, or null for an unknown year / invalid month. */
export function getDaysInBSMonth(year: BSYear, month: BSMonthIndex): number | null {
  const months = monthsOf(year);
  if (!months || !Number.isInteger(month) || month < 0 || month > 11) return null;
  return months[month];
}

/** All supported BS years, ascending. */
export function getAvailableBSYears(): BSYear[] {
  return [...YEARS];
}

/**
 * Day of week (0 = Sunday … 6 = Saturday) of the 1st of the given BS month,
 * or null for an unknown year / invalid month.
 */
export function getFirstDayOfWeek(year: BSYear, month: BSMonthIndex): number | null {
  if (getDaysInBSMonth(year, month) === null) return null;
  const diff = toOrdinal({ year, month, day: 1 }) - YEAR_OFFSETS[ANCHOR_BS_YEAR - FIRST_YEAR];
  return (((ANCHOR_DAY_OF_WEEK + diff) % 7) + 7) % 7;
}

/** Day of week (0 = Sunday … 6 = Saturday) of a BS date, or null if invalid. */
export function getBSDayOfWeek(date: BSDate): number | null {
  const first = getFirstDayOfWeek(date.year, date.month);
  if (first === null || !isConvertible(date)) return null;
  return (first + date.day - 1) % 7;
}
