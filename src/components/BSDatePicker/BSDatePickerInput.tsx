// src/components/BSDatePicker/BSDatePickerInput.tsx
import React, { useState, useEffect, useRef } from "react";
import { BSDate } from "@/lib/bs-calendar/types";
import { formatBSDate, parseBSDateString } from "@/lib/bs-calendar/dateUtils";
import { isValidBSDate } from "@/lib/bs-calendar/validators";
import { Calendar } from "lucide-react";

interface InputProps {
  value: BSDate;
  onChange: (date: BSDate) => void;
  onTogglePicker: () => void;
  isPickerOpen: boolean;
  locale: "en" | "np";
  className?: string;
}

const BSDatePickerInput: React.FC<InputProps> = ({
  value,
  onChange,
  onTogglePicker,
  isPickerOpen,
  locale,
  className = "",
}) => {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value) {
      const formatted = formatBSDate(value);
      if (formatted !== inputValue) {
        setInputValue(formatted);
      }
    }
  }, [value]);

  // Format string as YYYY/MM/DD based on digits only
  const formatDigits = (digits: string): string => {
    const d = digits.slice(0, 8);
    if (d.length <= 4) return d;
    if (d.length <= 6) return d.slice(0, 4) + "/" + d.slice(4);
    return d.slice(0, 4) + "/" + d.slice(4, 6) + "/" + d.slice(6);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digits = raw.replace(/\D/g, "");
    const formatted = formatDigits(digits);

    setInputValue(formatted);

    // Try to parse and auto-select if valid and complete
    if (formatted.length === 10) {
      const parsed = parseBSDateString(formatted);
      if (parsed && isValidBSDate(parsed)) {
        onChange(parsed);
      }
    }
  };

  // Sticky Slash: Prevent backspace from removing slashes
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const input = inputRef.current;
    if (!input) return;

    const cursorPos = input.selectionStart || 0;

    if (e.key === "Backspace") {
      // If cursor is right after a slash (positions 5 or 8 for YYYY/MM/DD)
      // Move cursor left instead of deleting
      if (cursorPos === 5 || cursorPos === 8) {
        e.preventDefault();
        input.setSelectionRange(cursorPos - 1, cursorPos - 1);
        return;
      }
      // If selection is on a slash, skip it
      const charBeforeCursor = inputValue.charAt(cursorPos - 1);
      if (charBeforeCursor === "/") {
        e.preventDefault();
        input.setSelectionRange(cursorPos - 1, cursorPos - 1);
        return;
      }
    }

    if (e.key === "Delete") {
      // If cursor is right before a slash
      const charAtCursor = inputValue.charAt(cursorPos);
      if (charAtCursor === "/") {
        e.preventDefault();
        input.setSelectionRange(cursorPos + 1, cursorPos + 1);
        return;
      }
    }

    if (e.key === "Enter") {
      const parsed = parseBSDateString(inputValue);
      if (parsed && isValidBSDate(parsed)) {
        onChange(parsed);
        onTogglePicker();
      } else {
        if (value) setInputValue(formatBSDate(value));
      }
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isPickerOpen) onTogglePicker();
    }
  };

  const handleBlur = () => {
    if (value) {
      const parsed = parseBSDateString(inputValue);
      if (!parsed || !isValidBSDate(parsed)) {
        setInputValue(formatBSDate(value));
      } else {
        const formatted = formatBSDate(parsed);
        if (formatted !== inputValue) {
          setInputValue(formatted);
        }
      }
    }
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        ref={inputRef}
        type="text"
        placeholder="YYYY/MM/DD"
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onClick={onTogglePicker}
        maxLength={10}
        className="w-full border border-border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-foreground bg-background placeholder-muted-foreground font-mono"
        aria-label="Date Input (BS)"
      />
      <Calendar className="absolute left-3 text-gray-400 dark:text-gray-500 w-5 h-5 pointer-events-none" />
    </div>
  );
};

export default BSDatePickerInput;
