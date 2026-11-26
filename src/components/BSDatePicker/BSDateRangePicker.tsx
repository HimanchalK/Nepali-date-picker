"use client";
// src/components/BSDatePicker/BSDateRangePicker.tsx
import React, { useState } from "react";
import BSDatePickerHeader from "./BSDatePickerHeader";
import BSDatePickerGrid from "./BSDatePickerGrid";
import { BSDate } from "@/lib/bs-calendar/types";
import { compareBSDates, isDateWithinBounds, isValidBSDate } from "@/lib/bs-calendar/validators";
import { getTodayBSDate } from "@/lib/bs-calendar/getters";
import { formatBSDate } from "@/lib/bs-calendar/dateUtils";
import { getInitialView } from "./viewUtils";
import { useOnChange } from "./hooks";

export interface DateRange {
  start: BSDate | null;
  end: BSDate | null;
}

export interface DateRangePickerProps {
  /** Controlled range. */
  value?: DateRange;
  /** Initial range when uncontrolled. */
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  className?: string;
  locale?: "en" | "np";
  minDate?: BSDate;
  maxDate?: BSDate;
  /** IANA time zone that decides "today", e.g. "Asia/Kathmandu". */
  timeZone?: string;
}

const EMPTY_RANGE: DateRange = { start: null, end: null };

/**
 * Next range after clicking `date`: the first click (or a click after a
 * complete range) starts a new range; the second click completes it, with the
 * two ends ordered.
 */
export function nextRange(range: DateRange, date: BSDate): DateRange {
  if (!range.start || range.end) return { start: date, end: null };
  return compareBSDates(date, range.start) < 0
    ? { start: date, end: range.start }
    : { start: range.start, end: date };
}

const BSDateRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  defaultValue,
  onChange,
  className = "",
  locale: localeProp = "en",
  minDate,
  maxDate,
  timeZone,
}) => {
  const today = getTodayBSDate({ timeZone });

  const [internalRange, setInternalRange] = useState<DateRange>(defaultValue ?? EMPTY_RANGE);
  const isControlled = value !== undefined;
  const range = isControlled ? value : internalRange;

  const [hoverDate, setHoverDate] = useState<BSDate | null>(null);
  const [view, setView] = useState(() => getInitialView(range.start, today, minDate, maxDate));
  const [locale, setLocale] = useState<"en" | "np">(localeProp);

  useOnChange(localeProp, setLocale);

  const handleDateSelect = (date: BSDate) => {
    if (!isValidBSDate(date) || !isDateWithinBounds(date, minDate, maxDate)) return;
    const newRange = nextRange(range, date);
    if (!isControlled) setInternalRange(newRange);
    onChange?.(newRange);
  };

  const choosingEnd = !!range.start && !range.end;

  return (
    <div className={`p-4 bg-background border border-border rounded-xl shadow-sm inline-block ${className}`}>
      <div className="flex justify-between mb-4 border-b border-border pb-2" aria-live="polite">
        <div className="text-sm font-medium text-muted-foreground">
          Start: <span className="text-foreground">{formatBSDate(range.start, { locale }) || "-"}</span>
        </div>
        <div className="text-sm font-medium text-muted-foreground">
          End: <span className="text-foreground">{formatBSDate(range.end, { locale }) || "-"}</span>
        </div>
      </div>

      <BSDatePickerHeader
        month={view.month}
        year={view.year}
        locale={locale}
        minDate={minDate}
        maxDate={maxDate}
        onMonthChange={(month, year) => setView({ year, month })}
        onLocaleChange={setLocale}
      />

      <BSDatePickerGrid
        year={view.year}
        month={view.month}
        selectedDate={null}
        locale={locale}
        today={today}
        minDate={minDate}
        maxDate={maxDate}
        rangeStart={range.start ?? undefined}
        rangeEnd={range.end ?? undefined}
        hoverDate={choosingEnd ? hoverDate : null}
        onSelectDate={handleDateSelect}
        onDateHover={choosingEnd ? setHoverDate : undefined}
        onNavigateMonth={(year, month) => setView({ year, month })}
      />
    </div>
  );
};

export default BSDateRangePicker;
