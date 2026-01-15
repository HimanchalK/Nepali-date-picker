// src/lib/bs-calendar/getters.ts

import bsMonthDaysRaw from "./data/bs-month-days.json";
import { BSMonthIndex, BSYear, BSDate } from "./types";

const bsMonthDays = bsMonthDaysRaw as Record<string, number[]>;

// Updated reference to start of dataset
const REF_YEAR = 1975;
const REF_DAY_OF_WEEK = 6; // Saturday (Calculated from known 2000-Wed anchor)

// 1st Baishakh 2081 BS = 2024-04-13 AD
const ANCHOR_BS_YEAR = 2081;
const ANCHOR_AD_DATE = new Date("2024-04-13T00:00:00"); 

/**
 * Returns today's date in BS
 */
export function getTodayBSDate(): BSDate {
  return convertADToBS(new Date());
}

/**
 * Converts AD Date to BS Date
 * This is a simplified converter using our dataset.
 */
export function convertADToBS(adDateRaw: Date): BSDate {
  const adDate = new Date(adDateRaw);
  adDate.setHours(0, 0, 0, 0);
  
  const anchor = new Date(ANCHOR_AD_DATE);
  anchor.setHours(0, 0, 0, 0);

  const diffTime = adDate.getTime() - anchor.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  let year = ANCHOR_BS_YEAR;
  let month = 0; // Baishakh
  let day = 1;

  if (diffDays === 0) return { year, month, day };

  if (diffDays > 0) {
    let daysToAdd = diffDays;
    while (daysToAdd > 0) {
      const daysInCurrentMonth = bsMonthDays[year.toString()]?.[month];
      if (!daysInCurrentMonth) break; 

      const remainingDaysInMonth = daysInCurrentMonth - day + 1;

      if (daysToAdd < remainingDaysInMonth) {
        day += daysToAdd;
        daysToAdd = 0;
      } else {
        daysToAdd -= remainingDaysInMonth;
        day = 1;
        month++;
        if (month > 11) {
          month = 0;
          year++;
        }
      }
    }
  } else {
    let daysToSub = Math.abs(diffDays);
    while (daysToSub > 0) {
      const daysCanSub = day - 1;
      
      if (daysToSub <= daysCanSub) {
        day -= daysToSub;
        daysToSub = 0;
      } else {
        daysToSub -= daysCanSub; 
        month--;
        if (month < 0) {
          month = 11;
          year--;
        }
        const daysInPrevMonth = bsMonthDays[year.toString()]?.[month];
        if (!daysInPrevMonth) break; 
        day = daysInPrevMonth;
        daysToSub--; 
      }
    }
  }

  return { year, month, day };
}

/**
 * Converts BS Date to AD Date
 * Calculates number of days from anchor and adds to anchor AD date.
 */
export function convertBSToAD(bsDate: BSDate): Date | null {
  if (!doesBSYearExist(bsDate.year)) return null;
  
  // Calculate days diff from ANCHOR_BS_YEAR (2081-01-01)
  // Logic: 
  // 1. Calculate days from ANCHOR_BS_YEAR to bsDate.year (year diff)
  // 2. Add accumulated days for each full year
  // 3. Add days for months in target year
  // 4. Add days in target month
  
  // Note: Dealing with positive/negative diffs (years before/after 2081)
  
  // Simpler approach: Calculate total days from REF_YEAR (1975) to bsDate
  // and total days from REF_YEAR to ANCHOR_BS_YEAR. The difference is the offset.
  
  const daysFromRefToTarget = getDaysFromRefYear(bsDate);
  const daysFromRefToAnchor = getDaysFromRefYear({ year: ANCHOR_BS_YEAR, month: 0, day: 1 });
  
  if (daysFromRefToTarget === null || daysFromRefToAnchor === null) return null;
  
  const diffDays = daysFromRefToTarget - daysFromRefToAnchor;
  
  const anchorAD = new Date(ANCHOR_AD_DATE);
  anchorAD.setDate(anchorAD.getDate() + diffDays);
  return anchorAD;
}

/**
 * Helper to calculate total days from REF_YEAR-01-01 to given BS date.
 */
function getDaysFromRefYear(date: BSDate): number | null {
  if (date.year < REF_YEAR) return null; // Or handle backward if needed, but we start at 1975
  
  let totalDays = 0;
  
  // Full years
  for (let y = REF_YEAR; y < date.year; y++) {
      const yearData = bsMonthDays[y.toString()];
      if (!yearData) return null;
      totalDays += yearData.slice(0, 12).reduce((a, b) => a + b, 0);
  }
  
  // Months in current year
  const currentYearData = bsMonthDays[date.year.toString()];
  if (!currentYearData) return null;
  
  for (let m = 0; m < date.month; m++) {
      totalDays += currentYearData[m];
  }
  
  // Days in current month
  totalDays += (date.day - 1);
  
  return totalDays;
}


export function doesBSYearExist(year: BSYear): boolean {
  return !!bsMonthDays[year.toString()];
}

export function getDaysInBSMonth(
  year: BSYear,
  month: BSMonthIndex
): number | null {
  const days = bsMonthDays[year.toString()];
  if (!days) return null;
  if (month < 0 || month > 11) return null;
  return days[month];
}

export function getAvailableBSYears(): BSYear[] {
  return Object.keys(bsMonthDays).map(Number).sort();
}

// Memoize the first day of week calculation to avoid performance hit on frequent re-renders
const firstDayCache: Record<string, number> = {};

export function getFirstDayOfWeek(year: BSYear, month: BSMonthIndex): number {
  const cacheKey = `${year}-${month}`;
  if (firstDayCache[cacheKey] !== undefined) {
      return firstDayCache[cacheKey];
  }

  if (!doesBSYearExist(year)) {
    return 0; 
  }

  let totalDays = 0;

  for (let y = REF_YEAR; y < year; y++) {
    const yearData = bsMonthDays[y.toString()];
    if (yearData) {
      const daysInYear = yearData.slice(0, 12).reduce((a, b) => a + b, 0);
      totalDays += daysInYear;
    }
  }

  const currentYearData = bsMonthDays[year.toString()];
  for (let m = 0; m < month; m++) {
    totalDays += currentYearData[m];
  }

  const result = (REF_DAY_OF_WEEK + totalDays) % 7;
  firstDayCache[cacheKey] = result;
  return result;
}
