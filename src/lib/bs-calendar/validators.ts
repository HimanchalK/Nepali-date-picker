// src/lib/bs-calendar/validators.ts

import { BSDay, BSMonthIndex, BSYear, BSDate } from "./types";
import { doesBSYearExist, getDaysInBSMonth } from "./getters";

/**
 * Validates BS year
 */
export function isValidBSYear(year: BSYear): boolean {
  if (typeof year !== "number") return false;
  return doesBSYearExist(year);
}

/**
 * Validates BS month index (0–11)
 */
export function isValidBSMonth(month: BSMonthIndex): boolean {
  if (typeof month !== "number") return false;
  return month >= 0 && month <= 11;
}

/**
 * Validates day based on year + month
 */
export function isValidBSDay(
  year: BSYear,
  month: BSMonthIndex,
  day: BSDay
): boolean {
  if (typeof day !== "number") return false;
  const daysInMonth = getDaysInBSMonth(year, month);
  if (!daysInMonth) return false;
  return day >= 1 && day <= daysInMonth;
}

/**
 * Validates full BS date object.
 * Returns false if date is null, undefined, or missing properties.
 */
export function isValidBSDate(date: BSDate | null | undefined): boolean {
  if (!date) return false;
  if (typeof date !== "object") return false;
  
  return (
    isValidBSYear(date.year) &&
    isValidBSMonth(date.month) &&
    isValidBSDay(date.year, date.month, date.day)
  );
}

/**
 * Compare two BS dates
 * Returns: negative if a < b, 0 if equal, positive if a > b
 */
export function compareBSDates(a: BSDate, b: BSDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

/**
 * Check if a date is within a range (inclusive)
 */
export function isDateInRange(date: BSDate, min: BSDate, max: BSDate): boolean {
  const cmpMin = compareBSDates(date, min);
  const cmpMax = compareBSDates(date, max);
  return cmpMin >= 0 && cmpMax <= 0;
}

