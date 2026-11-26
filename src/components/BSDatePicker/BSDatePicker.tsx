"use client";
// src/components/BSDatePicker/BSDatePicker.tsx
import React, { useState, useEffect, useRef } from "react";
import BSDatePickerInput from "./BSDatePickerInput";
import BSDatePickerHeader from "./BSDatePickerHeader";
import BSDatePickerGrid from "./BSDatePickerGrid";
import BSTimePicker from "./BSTimePicker";
import { BSDate } from "@/lib/bs-calendar/types";
import { isValidBSDate, isDateWithinBounds } from "@/lib/bs-calendar/validators";
import { getTodayBSDate } from "@/lib/bs-calendar/getters";
import { getInitialView } from "./viewUtils";
import { useOnChange } from "./hooks";

export interface BSDatePickerProps {
  /** Controlled value. Pass `null` for "no date selected". */
  value?: BSDate | null;
  /**
   * Initial value when uncontrolled. Defaults to today (or empty if today is
   * outside minDate/maxDate); pass `null` to start empty.
   */
  defaultValue?: BSDate | null;
  onChange?: (date: BSDate) => void;
  className?: string;
  locale?: "en" | "np";
  minDate?: BSDate;
  maxDate?: BSDate;
  mode?: "inline" | "popover";
  withTime?: boolean;
  /** IANA time zone that decides "today", e.g. "Asia/Kathmandu". Defaults to the browser's. */
  timeZone?: string;
}

const DEFAULT_TIME = { hour: 12, minute: 0 };

const BSDatePicker: React.FC<BSDatePickerProps> = ({
  value,
  defaultValue,
  onChange,
  className = "",
  locale: localeProp = "en",
  minDate,
  maxDate,
  mode = "inline",
  withTime = false,
  timeZone,
}) => {
  const today = getTodayBSDate({ timeZone });

  const [internalDate, setInternalDate] = useState<BSDate | null>(() => {
    if (defaultValue !== undefined) return defaultValue;
    const initialToday = getTodayBSDate({ timeZone });
    return initialToday && isDateWithinBounds(initialToday, minDate, maxDate) ? initialToday : null;
  });

  const isControlled = value !== undefined;
  const selectedDate: BSDate | null = isControlled ? value : internalDate;

  const [time, setTime] = useState(() => ({
    hour: selectedDate?.hour ?? DEFAULT_TIME.hour,
    minute: selectedDate?.minute ?? DEFAULT_TIME.minute,
  }));

  const [view, setView] = useState(() =>
    getInitialView(selectedDate, today, minDate, maxDate)
  );
  const [locale, setLocale] = useState<"en" | "np">(localeProp);
  const [isOpen, setIsOpen] = useState(mode === "inline");

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep in sync with props that may change after mount.
  useOnChange(localeProp, setLocale);
  useOnChange(mode, (m) => setIsOpen(m === "inline"));

  // Follow the selected date's month when it changes (e.g. typed or controlled).
  useOnChange(selectedDate ? `${selectedDate.year}-${selectedDate.month}` : null, () => {
    if (selectedDate) setView({ year: selectedDate.year, month: selectedDate.month });
  });

  // Follow an externally supplied time.
  useOnChange(
    selectedDate && (selectedDate.hour !== undefined || selectedDate.minute !== undefined)
      ? `${selectedDate.hour}:${selectedDate.minute}`
      : null,
    (key) => {
      if (key !== null && selectedDate) {
        setTime({
          hour: selectedDate.hour ?? DEFAULT_TIME.hour,
          minute: selectedDate.minute ?? DEFAULT_TIME.minute,
        });
      }
    }
  );

  // Close popover on outside click.
  useEffect(() => {
    if (mode === "inline") return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mode]);

  const commit = (date: BSDate) => {
    if (!isControlled) setInternalDate(date);
    onChange?.(date);
  };

  const withTimeFields = (date: BSDate, t = time): BSDate => {
    const { year, month, day } = date;
    return withTime ? { year, month, day, hour: t.hour, minute: t.minute, second: 0 } : { year, month, day };
  };

  const handleDateSelect = (date: BSDate) => {
    if (!isValidBSDate(date) || !isDateWithinBounds(date, minDate, maxDate)) return;
    commit(withTimeFields(date));
    if (mode === "popover" && !withTime) {
      setIsOpen(false);
      inputRef.current?.focus();
    }
  };

  const handleTimeChange = (t: { hour: number; minute: number }) => {
    setTime(t);
    // Without a date there is nothing to emit yet; the time is applied on date selection.
    if (selectedDate) commit(withTimeFields(selectedDate, t));
  };

  const openPicker = () => {
    if (mode === "popover") setIsOpen(true);
  };

  const closePicker = () => {
    if (mode === "popover") setIsOpen(false);
  };

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && mode === "popover" && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-left ${className}`}
      role="application"
      aria-label="Nepali Date Picker"
      onKeyDown={handleContainerKeyDown}
    >
      <BSDatePickerInput
        ref={inputRef}
        value={selectedDate}
        onChange={handleDateSelect}
        onOpenPicker={openPicker}
        onClosePicker={closePicker}
        isPickerOpen={isOpen}
        hasPopup={mode === "popover"}
        locale={locale}
        minDate={minDate}
        maxDate={maxDate}
        className="mb-2 w-full"
      />

      {isOpen && (
        <div
          className={`
              border border-border rounded-xl p-4 shadow-xl bg-background select-none transition-shadow hover:shadow-2xl
              ${mode === "popover" ? "absolute z-10 top-full left-0 mt-1 min-w-[320px]" : ""}
          `}
          role={mode === "popover" ? "dialog" : undefined}
          aria-label={mode === "popover" ? "Choose date" : undefined}
        >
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
            selectedDate={selectedDate}
            locale={locale}
            onSelectDate={handleDateSelect}
            onNavigateMonth={(year, month) => setView({ year, month })}
            today={today}
            minDate={minDate}
            maxDate={maxDate}
          />

          {withTime && <BSTimePicker value={time} onChange={handleTimeChange} />}
        </div>
      )}
    </div>
  );
};

export default BSDatePicker;
