import { BSDate } from "./types";

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

/**
 * Formats a BSDate object into a "YYYY/MM/DD" string.
 * @returns "YYYY/MM/DD", or an empty string if date is null/undefined.
 */
export const formatBSDate = (
  date: BSDate | null | undefined,
  options: { locale?: "en" | "np" } = {}
): string => {
  if (!date) return "";
  const y = String(date.year).padStart(4, "0");
  const m = String(date.month + 1).padStart(2, "0");
  const d = String(date.day).padStart(2, "0");
  const formatted = `${y}/${m}/${d}`;
  return options.locale === "np" ? toDevanagariDigits(formatted) : formatted;
};

/**
 * Parses "YYYY-MM-DD" or "YYYY/MM/DD" (ASCII or Devanagari digits; month and
 * day may be 1 or 2 digits) into a BSDate with a 0-indexed month.
 *
 * Only the *shape* is checked here: pair with isValidBSDate to confirm the
 * date exists in the calendar.
 * @returns A BSDate, or null if the string is not in the expected format.
 */
export const parseBSDateString = (dateStr: string): BSDate | null => {
  if (typeof dateStr !== "string") return null;
  const match = /^\s*(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*$/.exec(
    fromDevanagariDigits(dateStr)
  );
  if (!match) return null;

  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
};

/** Converts ASCII digits to Devanagari digits; other characters are kept. */
export const toDevanagariDigits = (num: number | string): string =>
  String(num).replace(/[0-9]/g, (d) => DEVANAGARI_DIGITS[Number(d)]);

/** Converts Devanagari digits to ASCII digits; other characters are kept. */
export const fromDevanagariDigits = (str: string): string =>
  str.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)));
