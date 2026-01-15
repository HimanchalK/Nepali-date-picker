import { BSDate } from "./types";

/**
 * Formats a BSDate object into a "YYYY/MM/DD" string.
 * @param date The BSDate object to format.
 * @returns A string in "YYYY/MM/DD" format, or an empty string if date is invalid/null.
 */
export const formatBSDate = (date: BSDate | null | undefined): string => {
  if (!date) return "";
  const y = date.year;
  const m = String(date.month + 1).padStart(2, '0');
  const d = String(date.day).padStart(2, '0');
  return `${y}/${m}/${d}`; 
};

/**
 * Parses a date string in "YYYY-MM-DD" or "YYYY/MM/DD" format into a BSDate object.
 * @param dateStr The date string to parse.
 * @returns A BSDate object, or null if parsing fails.
 */
export const parseBSDateString = (dateStr: string): BSDate | null => {
  if (!dateStr) return null;
  // Replace slashes with dashes to normalize or just split by regex
  const parts = dateStr.replace(/\//g, "-").split("-");
  
  if (parts.length !== 3) return null;

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    return null;
  }

  // Adjust month to 0-indexed
  return {
    year,
    month: month - 1,
    day,
  };
};

/**
 * Converts English numbers to Nepali numerals (Devanagari).
 * @param num The number or string containing English digits.
 * @returns String with Devanagari digits.
 */
export const toDevanagariDigits = (num: number | string): string => {
    const devanagariMap = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
    return String(num).replace(/\d/g, (d) => devanagariMap[Number(d)]);
};
