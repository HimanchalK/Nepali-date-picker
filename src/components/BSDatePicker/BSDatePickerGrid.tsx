// src/components/BSDatePicker/BSDatePickerGrid.tsx
import React from "react";
import BSDatePickerCell from "./BSDatePickerCell";
import { getDaysInBSMonth, getFirstDayOfWeek } from "@/lib/bs-calendar/getters";
import {
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_LONG_NP,
} from "@/lib/bs-calendar/constants";
import { BSDate } from "@/lib/bs-calendar/types";

interface GridProps {
  year: number;
  month: number;
  selectedDate: BSDate; 
  locale: "en" | "np";
  today: BSDate;
  minDate?: BSDate;
  maxDate?: BSDate;
  rangeStart?: BSDate;
  rangeEnd?: BSDate;
  hoverDate?: BSDate | null;
  onSelectDate: (date: BSDate) => void;
  onDateHover?: (date: BSDate) => void;
}

// Utility to compare dates
const compareBSDates = (a: BSDate, b: BSDate) => {
    if (a.year !== b.year) return a.year - b.year;
    if (a.month !== b.month) return a.month - b.month;
    return a.day - b.day;
};

const BSDatePickerGrid: React.FC<GridProps> = ({
  year,
  month,
  selectedDate,
  locale,
  today,
  minDate,
  maxDate,
  rangeStart,
  rangeEnd,
  hoverDate,
  onSelectDate,
  onDateHover,
}) => {
  const daysInMonth = getDaysInBSMonth(year, month) || 0;
  
  const [focusedDay, setFocusedDay] = React.useState<number>(1);

  React.useEffect(() => {
    if (selectedDate.year === year && selectedDate.month === month) {
        setFocusedDay(selectedDate.day);
    } else {
        setFocusedDay(1);
    }
  }, [year, month, selectedDate]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentDay: number) => {
    let newDay = currentDay;
    switch (e.key) {
        case "ArrowLeft": newDay -= 1; break;
        case "ArrowRight": newDay += 1; break;
        case "ArrowUp": newDay -= 7; break;
        case "ArrowDown": newDay += 7; break;
        default: return; 
    }
    e.preventDefault();
    if (newDay >= 1 && newDay <= daysInMonth) {
        setFocusedDay(newDay);
        setTimeout(() => {
            const el = document.getElementById(`bs-cell-${year}-${month}-${newDay}`);
            el?.focus();
        }, 0);
    }
  };

  const firstDayOfWeek = getFirstDayOfWeek(year, month);
  const blanks = Array(firstDayOfWeek).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const weekdays =
    locale === "en"
      ? WEEKDAYS_SHORT_EN
      : WEEKDAYS_LONG_NP.map((d) => d.replace("बार", "").slice(0, 1));

  return (
    <div>
      <div className="grid grid-cols-7 text-center font-medium mb-1 text-sm text-gray-500 dark:text-gray-400">
        {weekdays.map((day, idx) => (
          <div key={`${day}-${idx}`}>{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 row-gap-1" role="grid">
        {blanks.map((_, i) => (
          <div key={`b-${i}`} role="presentation" />
        ))}
        {days.map((day) => {
          const currentBSDate: BSDate = { year, month, day };
          
          const isSelected =
             selectedDate.day === day &&
             selectedDate.month === month &&
             selectedDate.year === year;
          
          let isRangeStart = false;
          let isRangeEnd = false;
          let isInRange = false;
          
          // Range Logic
          if (rangeStart) {
              const cmpStart = compareBSDates(currentBSDate, rangeStart);
              if (cmpStart === 0) isRangeStart = true;
              
              const endpoint = rangeEnd || hoverDate; 
              if (endpoint) {
                  const cmpEnd = compareBSDates(currentBSDate, endpoint);
                  if (cmpEnd === 0) {
                      isRangeEnd = true; 
                  }
                  
                  // Check if in between
                  let lower = rangeStart;
                  let upper = endpoint;
                  if (compareBSDates(lower, upper) > 0) {
                      [lower, upper] = [upper, lower];
                      if (cmpEnd === 0) { isRangeEnd = false; isRangeStart = true; } 
                      if (cmpStart === 0) { isRangeStart = false; isRangeEnd = true; } 
                  }
                  
                  if (compareBSDates(currentBSDate, lower) > 0 && compareBSDates(currentBSDate, upper) < 0) {
                      isInRange = true;
                  }
              }
          }

          const isToday = 
             today.day === day &&
             today.month === month &&
             today.year === year;

          const dateInt = year * 10000 + month * 100 + day;
          let isDisabled = false;
          if (minDate) {
              const minInt = minDate.year * 10000 + minDate.month * 100 + minDate.day;
              if (dateInt < minInt) isDisabled = true;
          }
          if (maxDate) {
              const maxInt = maxDate.year * 10000 + maxDate.month * 100 + maxDate.day;
              if (dateInt > maxInt) isDisabled = true;
          }

          const isFocused = focusedDay === day;
          
          return (
            <BSDatePickerCell
              key={day}
              id={`bs-cell-${year}-${month}-${day}`}
              day={day}
              month={month}
              year={year}
              isSelected={isSelected && !rangeStart} 
              isRangeStart={isRangeStart}
              isRangeEnd={isRangeEnd}
              isInRange={isInRange}
              isToday={isToday}
              isDisabled={isDisabled}
              locale={locale}
              tabIndex={isFocused ? 0 : -1}
              onSelectDate={(d) => {
                setFocusedDay(day); 
                onSelectDate(d);
              }}
              onMouseEnter={() => onDateHover?.(currentBSDate)}
              onKeyDown={handleKeyDown}
            />
          );
        })}
      </div>
    </div>
  );
};

export default BSDatePickerGrid;
