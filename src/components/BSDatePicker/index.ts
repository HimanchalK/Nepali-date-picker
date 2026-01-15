// Main component exports
import BSDatePicker from "./BSDatePicker";
import BSDateRangePicker, { DateRange } from "./BSDateRangePicker";
import BSTimePicker from "./BSTimePicker";

export default BSDatePicker;
export { BSDatePicker, BSDateRangePicker, BSTimePicker };
export type { DateRange };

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
} from "@/lib/bs-calendar/getters";

export {
  isValidBSDate,
  isDateInRange,
  compareBSDates,
} from "@/lib/bs-calendar/validators";

export {
  formatBSDate,
  parseBSDateString,
} from "@/lib/bs-calendar/dateUtils";

export {
  BS_MONTHS_EN,
  BS_MONTHS_NP,
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_LONG_NP,
} from "@/lib/bs-calendar/constants";
