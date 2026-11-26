"use client";
// src/components/BSDatePicker/BSDatePickerGrid.tsx
import React, { useEffect, useRef, useState } from "react";
import BSDatePickerCell from "./BSDatePickerCell";
import { addBSDays, getDaysInBSMonth, getFirstDayOfWeek } from "@/lib/bs-calendar/getters";
import {
  BS_MONTHS_EN,
  BS_MONTHS_NP,
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_LONG_EN,
  WEEKDAYS_LONG_NP,
} from "@/lib/bs-calendar/constants";
import { BSDate } from "@/lib/bs-calendar/types";
import { compareBSDates, isDateWithinBounds } from "@/lib/bs-calendar/validators";
import { toDevanagariDigits } from "@/lib/bs-calendar/dateUtils";

interface GridProps {
  year: number;
  month: number;
  selectedDate?: BSDate | null;
  locale: "en" | "np";
  today?: BSDate | null;
  minDate?: BSDate;
  maxDate?: BSDate;
  rangeStart?: BSDate;
  rangeEnd?: BSDate;
  hoverDate?: BSDate | null;
  onSelectDate: (date: BSDate) => void;
  onDateHover?: (date: BSDate) => void;
  /** Called when keyboard navigation moves into another month. */
  onNavigateMonth?: (year: number, month: number) => void;
}

const inMonth = (d: BSDate | null | undefined, year: number, month: number): d is BSDate =>
  !!d && d.year === year && d.month === month;

/** Same day in a month `delta` months away, clamped to that month's length. */
const shiftMonth = (date: BSDate, delta: number): BSDate | null => {
  const index = date.year * 12 + date.month + delta;
  const year = Math.floor(index / 12);
  const month = index - year * 12;
  const days = getDaysInBSMonth(year, month);
  return days === null ? null : { year, month, day: Math.min(date.day, days) };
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
  onNavigateMonth,
}) => {
  const daysInMonth = getDaysInBSMonth(year, month) ?? 0;
  const isEnabled = (day: number) =>
    day >= 1 && day <= daysInMonth && isDateWithinBounds({ year, month, day }, minDate, maxDate);

  // The day that should be in the tab order when entering the grid.
  const defaultFocusDay = (() => {
    if (inMonth(selectedDate, year, month) && isEnabled(selectedDate.day)) return selectedDate.day;
    if (inMonth(today, year, month) && isEnabled(today.day)) return today.day;
    for (let d = 1; d <= daysInMonth; d++) if (isEnabled(d)) return d;
    return null;
  })();

  const [focusedDay, setFocusedDay] = useState<number | null>(defaultFocusDay);
  // A date that keyboard navigation wants focused once its month is rendered.
  const pendingFocus = useRef<BSDate | null>(null);

  // Reset roving focus when the shown month, selection or bounds change,
  // unless keyboard navigation is moving into this month.
  useEffect(() => {
    setFocusedDay(inMonth(pendingFocus.current, year, month) ? pendingFocus.current.day : defaultFocusDay);
  }, [year, month, defaultFocusDay]);

  // Move DOM focus once the target cell has rendered.
  useEffect(() => {
    const target = pendingFocus.current;
    if (inMonth(target, year, month)) {
      pendingFocus.current = null;
      document.getElementById(`bs-cell-${year}-${month}-${target.day}`)?.focus();
    }
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentDay: number) => {
    const current: BSDate = { year, month, day: currentDay };
    const dow = ((getFirstDayOfWeek(year, month) ?? 0) + currentDay - 1) % 7;
    let target: BSDate | null;
    switch (e.key) {
      case "ArrowLeft": target = addBSDays(current, -1); break;
      case "ArrowRight": target = addBSDays(current, 1); break;
      case "ArrowUp": target = addBSDays(current, -7); break;
      case "ArrowDown": target = addBSDays(current, 7); break;
      case "Home": target = addBSDays(current, -dow); break;
      case "End": target = addBSDays(current, 6 - dow); break;
      case "PageUp": target = shiftMonth(current, -1); break;
      case "PageDown": target = shiftMonth(current, 1); break;
      default: return;
    }
    e.preventDefault();

    // Bounds are contiguous, so a disabled target means we hit min/max: stay put.
    if (!target || !isDateWithinBounds(target, minDate, maxDate)) return;

    if (target.year === year && target.month === month) {
      pendingFocus.current = target;
      setFocusedDay(target.day);
    } else if (onNavigateMonth) {
      pendingFocus.current = target;
      onNavigateMonth(target.year, target.month);
    }
  };

  const firstDayOfWeek = getFirstDayOfWeek(year, month) ?? 0;
  const cells: (number | null)[] = [
    ...Array<null>(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const weekdays =
    locale === "en"
      ? WEEKDAYS_SHORT_EN
      : WEEKDAYS_LONG_NP.map((d) => d.replace("बार", "").slice(0, 1));
  const weekdayNames = locale === "en" ? WEEKDAYS_LONG_EN : WEEKDAYS_LONG_NP;
  const monthName = (locale === "en" ? BS_MONTHS_EN : BS_MONTHS_NP)[month];
  const yearLabel = locale === "en" ? String(year) : toDevanagariDigits(year);

  // Range end point: committed end, or the hovered date while choosing.
  const endpoint = rangeStart ? rangeEnd || hoverDate || undefined : undefined;
  const [lower, upper] =
    rangeStart && endpoint && compareBSDates(rangeStart, endpoint) > 0
      ? [endpoint, rangeStart]
      : [rangeStart, endpoint];

  return (
    <div role="grid" aria-label={`${monthName} ${yearLabel}`}>
      <div role="row" className="grid grid-cols-7 text-center font-medium mb-1 text-sm text-gray-500 dark:text-gray-400">
        {weekdays.map((day, idx) => (
          <div key={`${day}-${idx}`} role="columnheader" aria-label={weekdayNames[idx]}>
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 row-gap-1">
        {weeks.map((week, w) => (
          <div key={w} role="row" className="contents">
            {week.map((day, i) => {
              if (day === null) return <div key={`b-${w}-${i}`} role="gridcell" aria-hidden="true" />;

              const date: BSDate = { year, month, day };
              const isSelected = !rangeStart && inMonth(selectedDate, year, month) && selectedDate.day === day;
              const isRangeStart = !!lower && compareBSDates(date, lower) === 0;
              const isRangeEnd = !!upper && compareBSDates(date, upper) === 0;
              const isInRange =
                !!lower && !!upper && compareBSDates(date, lower) > 0 && compareBSDates(date, upper) < 0;

              return (
                <BSDatePickerCell
                  key={day}
                  id={`bs-cell-${year}-${month}-${day}`}
                  day={day}
                  month={month}
                  year={year}
                  isSelected={isSelected}
                  isRangeStart={isRangeStart}
                  isRangeEnd={isRangeEnd}
                  isInRange={isInRange}
                  isToday={inMonth(today, year, month) && today.day === day}
                  isDisabled={!isEnabled(day)}
                  locale={locale}
                  tabIndex={focusedDay === day ? 0 : -1}
                  onSelectDate={(d) => {
                    setFocusedDay(d.day);
                    onSelectDate(d);
                  }}
                  onMouseEnter={onDateHover}
                  onKeyDown={handleKeyDown}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BSDatePickerGrid;
