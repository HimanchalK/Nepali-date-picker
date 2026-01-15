// src/components/BSDatePicker/BSDateRangePicker.tsx
import React, { useState, useEffect, useRef } from "react";
import BSDatePickerHeader from "./BSDatePickerHeader";
import BSDatePickerGrid from "./BSDatePickerGrid";
import { BSDate } from "@/lib/bs-calendar/types";
import { isValidBSDate } from "@/lib/bs-calendar/validators";
import { getTodayBSDate } from "@/lib/bs-calendar/getters";

export interface DateRange {
  start: BSDate | null;
  end: BSDate | null;
}

interface DateRangePickerProps {
  onChange: (range: DateRange) => void;
  className?: string;
  locale?: "en" | "np";
  minDate?: BSDate;
  maxDate?: BSDate;
}

const BSDateRangePicker: React.FC<DateRangePickerProps> = ({
  onChange,
  className = "",
  locale: initialLocale = "en",
  minDate,
  maxDate,
}) => {
  const today = getTodayBSDate();
  
  // Internal selection state
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [hoverDate, setHoverDate] = useState<BSDate | null>(null);
  
  // View State
  const [displayMonth, setDisplayMonth] = useState<number>(today.month);
  const [displayYear, setDisplayYear] = useState<number>(today.year);
  const [locale, setLocale] = useState<"en" | "np">(initialLocale);

  const handleDateSelect = (date: BSDate) => {
    if (!isValidBSDate(date)) return;

    let newRange = { ...range };

    if (!range.start || (range.start && range.end)) {
      newRange = { start: date, end: null };
    } else {
      const startInt = range.start.year * 10000 + range.start.month * 100 + range.start.day;
      const currentInt = date.year * 10000 + date.month * 100 + date.day;

      if (currentInt < startInt) {
         newRange = { start: date, end: range.start };
      } else {
         newRange = { start: range.start, end: date };
      }
    }

    setRange(newRange);
    onChange(newRange);
  };

  const handleMonthChange = (month: number, year: number) => {
    setDisplayMonth(month);
    setDisplayYear(year);
  };

  // DARK MODE: Added bg-white dark:bg-slate-900 etc.
  return (
    <div className={`p-4 bg-background border border-border rounded-xl shadow-sm inline-block ${className}`}>
       <div className="flex justify-between mb-4 border-b border-border pb-2">
            <div className="text-sm font-medium text-muted-foreground">
                Start: <span className="text-foreground">{range.start ? `${range.start.year}-${range.start.month + 1}-${range.start.day}` : '-'}</span>
            </div>
            <div className="text-sm font-medium text-muted-foreground">
                End: <span className="text-foreground">{range.end ? `${range.end.year}-${range.end.month + 1}-${range.end.day}` : '-'}</span>
            </div>
       </div>

       <BSDatePickerHeader
            month={displayMonth}
            year={displayYear}
            locale={locale}
            minDate={minDate}
            maxDate={maxDate}
            onMonthChange={handleMonthChange}
            onLocaleChange={setLocale}
       />

       <BSDatePickerGrid
            year={displayYear}
            month={displayMonth}
            selectedDate={range.start || today} 
            locale={locale}
            today={today}
            minDate={minDate}
            maxDate={maxDate}
            rangeStart={range.start || undefined}
            rangeEnd={range.end || undefined}
            hoverDate={range.start && !range.end ? hoverDate : null} 
            onSelectDate={handleDateSelect}
            onDateHover={setHoverDate}
       />
    </div>
  );
};

export default BSDateRangePicker;
