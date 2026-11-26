"use client";
// src/components/BSDatePicker/BSDatePickerCell.tsx
import React from "react";
import { BSDate } from "@/lib/bs-calendar/types";
import { isValidBSDate } from "@/lib/bs-calendar/validators";
import { BS_MONTHS_EN, BS_MONTHS_NP } from "@/lib/bs-calendar/constants";
import { toDevanagariDigits } from "@/lib/bs-calendar/dateUtils";

interface CellProps {
  day: number;
  month: number;
  year: number;
  isSelected: boolean;
  isToday: boolean;
  isDisabled: boolean;
  isRangeStart?: boolean;
  isRangeEnd?: boolean;
  isInRange?: boolean;
  locale: "en" | "np";
  tabIndex?: number;
  id?: string;
  onSelectDate: (date: BSDate) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>, day: number) => void;
  onMouseEnter?: (date: BSDate) => void;
}

const BSDatePickerCell: React.FC<CellProps> = React.memo(({
  day,
  month,
  year,
  isSelected,
  isToday,
  isDisabled,
  isRangeStart,
  isRangeEnd,
  isInRange,
  locale,
  tabIndex = -1,
  id,
  onSelectDate,
  onKeyDown,
  onMouseEnter,
}) => {
  const dateObj = { year, month, day };
  const isValid = isValidBSDate(dateObj) && !isDisabled; 

  // Base focusing ring
  const focusClass = "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 dark:focus:ring-offset-slate-900 z-10";
  
  const baseClass = "w-full h-10 flex items-center justify-center text-sm font-medium transition-colors relative";
  
  // Update colors to use warm palette variables
  let stateClass = "text-foreground/80 dark:text-foreground/90 hover:bg-primary/10 dark:hover:bg-primary/20 hover:text-primary dark:hover:text-primary rounded-full mx-0.5 w-[calc(100%-4px)]"; 
  
  if (isInRange) {
      stateClass = "bg-primary/10 dark:bg-primary/20 text-primary dark:text-primary-foreground rounded-none w-full mx-0";
  }
  
  if (isSelected || isRangeStart || isRangeEnd) {
      stateClass = "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 w-full mx-0";
      
      if (isRangeStart && isRangeEnd) {
          stateClass += " rounded-full mx-0.5 w-[calc(100%-4px)]";
      } else if (isRangeStart) {
          stateClass += " rounded-l-full rounded-r-none";
      } else if (isRangeEnd) {
          stateClass += " rounded-r-full rounded-l-none";
      } else {
          stateClass += " rounded-full mx-0.5 w-[calc(100%-4px)]";
      }
  } else if (isToday && !isInRange) {
      stateClass = "border border-primary text-primary font-bold bg-primary/5 dark:bg-primary/10 rounded-full mx-0.5 w-[calc(100%-4px)]"; 
  }
  
  if (!isValid) {
      stateClass = "text-muted-foreground/30 dark:text-muted-foreground/30 cursor-not-allowed bg-transparent hover:bg-transparent rounded-full mx-0.5 w-[calc(100%-4px)]";
  }

  return (
    <button
      type="button"
      id={id}
      role="gridcell"
      tabIndex={isValid ? tabIndex : -1} 
      aria-selected={!!(isSelected || isRangeStart || isRangeEnd)}
      aria-current={isToday ? "date" : undefined}
      aria-label={
        locale === "en"
          ? `${day} ${BS_MONTHS_EN[month]} ${year}`
          : `${toDevanagariDigits(day)} ${BS_MONTHS_NP[month]} ${toDevanagariDigits(year)}`
      }
      disabled={!isValid}
      onClick={() => isValid && onSelectDate(dateObj)}
      onKeyDown={(e) => isValid && onKeyDown?.(e, day)}
      onMouseEnter={() => isValid && onMouseEnter?.(dateObj)}
      className={`${baseClass} ${stateClass} ${focusClass}`}
    >
      {locale === "en" ? day : toDevanagariDigits(day)}
    </button>
  );
});

BSDatePickerCell.displayName = "BSDatePickerCell";

export default BSDatePickerCell;
