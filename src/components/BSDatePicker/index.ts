// Main component exports
import BSDatePicker from "./BSDatePicker";
import BSDateRangePicker from "./BSDateRangePicker";
import type { DateRange, DateRangePickerProps } from "./BSDateRangePicker";
import type { BSDatePickerProps } from "./BSDatePicker";
import BSTimePicker from "./BSTimePicker";

export default BSDatePicker;
export { BSDatePicker, BSDateRangePicker, BSTimePicker };
export type { DateRange, DateRangePickerProps, BSDatePickerProps };

// Re-export core types for convenience
export type { BSDate, BSYear, BSMonthIndex, BSDay } from "@/lib/bs-calendar/types";

// Re-export core utilities
export {
  convertADToBS,
  convertBSToAD,
  getTodayBSDate,
  getDaysInBSMonth,
  getFirstDayOfWeek,
  getAvailableBSYears,
  doesBSYearExist,
  addBSDays,
  getBSDayOfWeek,
  getSupportedBSRange,
  getSupportedADRange,
} from "@/lib/bs-calendar/getters";
export type { TodayOptions } from "@/lib/bs-calendar/getters";

export {
  isValidBSDate,
  isDateInRange,
  compareBSDates,
  isDateWithinBounds,
  isSameBSDate,
} from "@/lib/bs-calendar/validators";

export {
  formatBSDate,
  parseBSDateString,
  toDevanagariDigits,
  fromDevanagariDigits,
} from "@/lib/bs-calendar/dateUtils";

export {
  BS_MONTHS_EN,
  BS_MONTHS_NP,
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_LONG_NP,
  WEEKDAYS_LONG_EN,
} from "@/lib/bs-calendar/constants";
