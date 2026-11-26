import { BSDate } from "@/lib/bs-calendar/types";
import { compareBSDates, isValidBSDate } from "@/lib/bs-calendar/validators";
import { getSupportedBSRange } from "@/lib/bs-calendar/getters";

export interface MonthView {
  year: number;
  month: number;
}

/**
 * Picks the month to show first: the selected date, else today, clamped to
 * minDate/maxDate and to the supported calendar range.
 */
export function getInitialView(
  selected: BSDate | null | undefined,
  today: BSDate | null | undefined,
  minDate?: BSDate,
  maxDate?: BSDate
): MonthView {
  const supported = getSupportedBSRange();
  let target: BSDate =
    (isValidBSDate(selected) && selected) || (isValidBSDate(today) && today) || supported.min;

  const lower = minDate && isValidBSDate(minDate) ? minDate : supported.min;
  const upper = maxDate && isValidBSDate(maxDate) ? maxDate : supported.max;
  if (compareBSDates(target, lower) < 0) target = lower;
  if (compareBSDates(target, upper) > 0) target = upper;

  return { year: target.year, month: target.month };
}
