// src/lib/bs-calendar/types.ts

export type BSYear = number; // e.g. 2081
export type BSMonthIndex = number; // 0 - 11
export type BSDay = number; // 1 - 32

export interface BSDate {
  year: BSYear;
  month: BSMonthIndex;
  day: BSDay;
  hour?: number; // 0-23
  minute?: number; // 0-59
  second?: number; // 0-59
}
