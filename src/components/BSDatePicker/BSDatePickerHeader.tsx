"use client";
// src/components/BSDatePicker/BSDatePickerHeader.tsx
import React from "react";
import { BS_MONTHS_EN, BS_MONTHS_NP } from "@/lib/bs-calendar/constants";
import { getAvailableBSYears } from "@/lib/bs-calendar/getters";
import { toDevanagariDigits } from "@/lib/bs-calendar/dateUtils";
import { BSDate } from "@/lib/bs-calendar/types";

interface HeaderProps {
  month: number;
  year: number;
  locale: "en" | "np";
  minDate?: BSDate;
  maxDate?: BSDate;
  onMonthChange: (month: number, year: number) => void;
  onLocaleChange: (locale: "en" | "np") => void;
}

const BSDatePickerHeader: React.FC<HeaderProps> = ({
  month,
  year,
  locale,
  minDate,
  maxDate,
  onMonthChange,
  onLocaleChange,
}) => {
  const availableYears = getAvailableBSYears();
  const months = locale === "en" ? BS_MONTHS_EN : BS_MONTHS_NP;

  // Filter years based on min/max
  const filteredYears = availableYears.filter((y) => {
    if (minDate && y < minDate.year) return false;
    if (maxDate && y > maxDate.year) return false;
    return true;
  });
  // Never leave the <select> without an option for the year being shown.
  if (!filteredYears.includes(year)) filteredYears.push(year);
  filteredYears.sort((a, b) => a - b);

  // Determine min/max month for current year
  let minMonth = 0;
  let maxMonth = 11;
  if (minDate && year === minDate.year) minMonth = minDate.month;
  if (maxDate && year === maxDate.year) maxMonth = maxDate.month;

  const canGoPrev = () => {
    if (month > minMonth) return true;
    return filteredYears.includes(year - 1);
  };

  const canGoNext = () => {
    if (month < maxMonth) return true;
    return filteredYears.includes(year + 1);
  };

  const prevMonth = () => {
    if (!canGoPrev()) return;
    let newMonth = month - 1;
    let newYear = year;
    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    }
    onMonthChange(newMonth, newYear);
  };

  const nextMonth = () => {
    if (!canGoNext()) return;
    let newMonth = month + 1;
    let newYear = year;
    if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }
    onMonthChange(newMonth, newYear);
  };

  const handleMonthSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onMonthChange(Number(e.target.value), year);
  };

  const handleYearSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newYear = Number(e.target.value);
    // Clamp month if out of range for new year
    let newMonth = month;
    if (minDate && newYear === minDate.year && month < minDate.month) {
      newMonth = minDate.month;
    }
    if (maxDate && newYear === maxDate.year && month > maxDate.month) {
      newMonth = maxDate.month;
    }
    onMonthChange(newMonth, newYear);
  };

  const prevDisabled = !canGoPrev();
  const nextDisabled = !canGoNext();

  // Chevron button styles
  const chevronClass = (disabled: boolean) =>
    `w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
      disabled
        ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
        : "hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300"
    }`;

  // Select styling
  const selectClass =
    "appearance-none bg-transparent font-semibold text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary rounded px-1 py-0.5 text-center hover:bg-muted transition-colors";


  return (
    <div className="flex justify-between items-center mb-4 px-1">
      <button
        type="button"
        onClick={prevMonth}
        disabled={prevDisabled}
        className={chevronClass(prevDisabled)}
        aria-label="Previous Month"
      >
        &lt;
      </button>

      <div className="flex items-center gap-1">
        {/* Month Dropdown */}
        <select
          value={month}
          onChange={handleMonthSelect}
          className={selectClass}
          aria-label="Select Month"
        >
          {months.map((m, i) => {
            // Disable months outside min/max for current year
            const disabled =
              (minDate && year === minDate.year && i < minDate.month) ||
              (maxDate && year === maxDate.year && i > maxDate.month);
            return (
              <option key={i} value={i} disabled={disabled} className="dark:bg-slate-800">
                {m}
              </option>
            );
          })}
        </select>

        {/* Year Dropdown */}
        <select
          value={year}
          onChange={handleYearSelect}
          className={selectClass}
          aria-label="Select Year"
        >
          {filteredYears.map((y) => (
            <option key={y} value={y} className="dark:bg-slate-800">
              {locale === "en" ? y : toDevanagariDigits(y)}
            </option>
          ))}
        </select>

        {/* Locale Toggle Button */}
        <button
          type="button"
          onClick={() => onLocaleChange(locale === "en" ? "np" : "en")}
          className="ml-2 px-2 py-1 text-xs font-bold rounded border border-gray-300 dark:border-slate-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Toggle Language"
          title="Toggle Language"
        >
          {locale === "en" ? "NP" : "EN"}
        </button>
      </div>

      <button
        type="button"
        onClick={nextMonth}
        disabled={nextDisabled}
        className={chevronClass(nextDisabled)}
        aria-label="Next Month"
      >
        &gt;
      </button>
    </div>
  );
};

export default BSDatePickerHeader;
