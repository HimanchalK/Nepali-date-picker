// src/components/BSDatePicker/BSDatePicker.tsx
import React, { useState, useEffect, useRef } from "react";
import BSDatePickerInput from "./BSDatePickerInput";
import BSDatePickerHeader from "./BSDatePickerHeader";
import BSDatePickerGrid from "./BSDatePickerGrid";
import BSTimePicker from "./BSTimePicker";
import { BSDate } from "@/lib/bs-calendar/types";
import { isValidBSDate } from "@/lib/bs-calendar/validators";
import { getTodayBSDate } from "@/lib/bs-calendar/getters";

interface BSDatePickerProps {
  value?: BSDate;
  defaultValue?: BSDate;
  onChange?: (date: BSDate) => void;
  className?: string;
  locale?: "en" | "np";
  minDate?: BSDate;
  maxDate?: BSDate;
  mode?: "inline" | "popover";
  withTime?: boolean;
}

const BSDatePicker: React.FC<BSDatePickerProps> = ({
  value,
  defaultValue,
  onChange,
  className = "",
  locale: initialLocale = "en",
  minDate,
  maxDate,
  mode = "inline", 
  withTime = false,
}) => {
  // --- State ---
  const today = getTodayBSDate();
  
  const [internalDate, setInternalDate] = useState<BSDate>(
    defaultValue || { ...today, hour: 12, minute: 0 }
  );
  
  const isControlled = value !== undefined;
  const selectedDate = isControlled ? value : internalDate;

  const safeSelectedDate = {
      ...selectedDate,
      hour: selectedDate.hour ?? 12,
      minute: selectedDate.minute ?? 0,
      second: selectedDate.second ?? 0,
  };

  const [displayMonth, setDisplayMonth] = useState<number>(safeSelectedDate.month);
  const [displayYear, setDisplayYear] = useState<number>(safeSelectedDate.year);
  const [locale, setLocale] = useState<"en" | "np">(initialLocale);

  const [isOpen, setIsOpen] = useState(mode === "inline");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDisplayMonth(safeSelectedDate.month);
    setDisplayYear(safeSelectedDate.year);
  }, [safeSelectedDate.year, safeSelectedDate.month]);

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

  const handleDateSelect = (date: BSDate) => {
    if (!isValidBSDate(date)) return;
    
    const newDate = {
        ...date,
        hour: safeSelectedDate.hour,
        minute: safeSelectedDate.minute,
        second: safeSelectedDate.second,
    };

    if (!isControlled) {
      setInternalDate(newDate);
    }
    onChange?.(newDate);
    
    if (mode === "popover" && !withTime) {
        setIsOpen(false);
    }
  };

  const handleTimeChange = (time: { hour: number; minute: number }) => {
      const newDate = {
          ...safeSelectedDate,
          hour: time.hour,
          minute: time.minute,
          second: 0
      };
      
      if (!isControlled) {
          setInternalDate(newDate);
      }
      onChange?.(newDate);
  };

  const handleMonthChange = (month: number, year: number) => {
    setDisplayMonth(month);
    setDisplayYear(year);
  };
  
  const handleInputToggle = () => {
      if (mode === "popover") setIsOpen(!isOpen);
  };

  // DARK MODE: Added bg-white dark:bg-slate-900 border etc.
  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-left ${className}`} 
      role="application"
      aria-label="Nepali Date Picker"
    >
      <BSDatePickerInput 
          value={safeSelectedDate} 
          onChange={handleDateSelect}
          onTogglePicker={handleInputToggle}
          isPickerOpen={isOpen}
          locale={locale}
          className="mb-2 w-full"
      />

      {isOpen && (
          <div className={`
              border border-border rounded-xl p-4 shadow-xl bg-background select-none transition-shadow hover:shadow-2xl
              ${mode === "popover" ? "absolute z-10 top-full left-0 mt-1 min-w-[320px]" : ""}
          `}>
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
                selectedDate={safeSelectedDate}
                locale={locale}
                onSelectDate={handleDateSelect}
                today={today}
                minDate={minDate}
                maxDate={maxDate}
              />
              
              {withTime && (
                  <BSTimePicker 
                      value={{ hour: safeSelectedDate.hour, minute: safeSelectedDate.minute }} 
                      onChange={handleTimeChange}
                  />
              )}
          </div>
      )}
    </div>
  );
};

export default BSDatePicker;
