"use client";
// src/components/BSDatePicker/BSDatePickerInput.tsx
import React, { useState, useEffect, useLayoutEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { BSDate } from "@/lib/bs-calendar/types";
import {
  formatBSDate,
  parseBSDateString,
  fromDevanagariDigits,
  toDevanagariDigits,
} from "@/lib/bs-calendar/dateUtils";
import { isValidBSDate, isDateWithinBounds } from "@/lib/bs-calendar/validators";
import { Calendar } from "lucide-react";

interface InputProps {
  value: BSDate | null;
  onChange: (date: BSDate) => void;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  isPickerOpen: boolean;
  /** True when the calendar is a popover controlled by this input. */
  hasPopup?: boolean;
  /** Digits shown in the field; typing accepts either script regardless. */
  locale?: "en" | "np";
  minDate?: BSDate;
  maxDate?: BSDate;
  className?: string;
}

/** Formats up to 8 digits as YYYY/MM/DD. */
export const formatDigits = (digits: string): string => {
  const d = digits.slice(0, 8);
  if (d.length <= 4) return d;
  if (d.length <= 6) return d.slice(0, 4) + "/" + d.slice(4);
  return d.slice(0, 4) + "/" + d.slice(4, 6) + "/" + d.slice(6);
};

/** Caret position in a formatDigits() string just after the n-th digit. */
const caretAfterDigits = (formatted: string, n: number): number => {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i]) && ++seen === n) return i + 1;
  }
  return formatted.length;
};

const countDigits = (s: string) => s.replace(/\D/g, "").length;

const BSDatePickerInput = forwardRef<HTMLInputElement, InputProps>(function BSDatePickerInput(
  { value, onChange, onOpenPicker, onClosePicker, isPickerOpen, hasPopup = false, locale = "en", minDate, maxDate, className = "" },
  ref
) {
  // inputValue is always kept in ASCII digits; Devanagari is display-only
  // (one char per digit, so caret positions are identical in both scripts).
  const formattedValue = formatBSDate(value);
  const [inputValue, setInputValue] = useState(formattedValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);

  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  // Reflect external value changes (only when the committed value actually changes).
  useEffect(() => {
    setInputValue(formattedValue);
  }, [formattedValue]);

  // Restore the caret after re-formatting so editing mid-string doesn't jump to the end.
  useLayoutEffect(() => {
    if (pendingCaret.current !== null && inputRef.current === document.activeElement) {
      inputRef.current?.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  });

  const parseAcceptable = (text: string): BSDate | null => {
    const parsed = parseBSDateString(text);
    return parsed && isValidBSDate(parsed) && isDateWithinBounds(parsed, minDate, maxDate)
      ? parsed
      : null;
  };

  const applyDigits = (digits: string, digitsBeforeCaret: number) => {
    const formatted = formatDigits(digits);
    pendingCaret.current = caretAfterDigits(formatted, digitsBeforeCaret);
    setInputValue(formatted);

    if (formatted.length === 10) {
      const parsed = parseAcceptable(formatted);
      if (parsed) onChange(parsed);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = fromDevanagariDigits(e.target.value);
    const caret = e.target.selectionStart ?? raw.length;
    applyDigits(raw.replace(/\D/g, ""), countDigits(raw.slice(0, caret)));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const input = inputRef.current;
    if (!input) return;
    const start = input.selectionStart ?? 0;
    const hasSelection = start !== (input.selectionEnd ?? start);

    // Backspace right after a slash deletes the digit before the slash.
    if (e.key === "Backspace" && !hasSelection && inputValue.charAt(start - 1) === "/") {
      e.preventDefault();
      const before = countDigits(inputValue.slice(0, start)); // digits before caret
      const digits = inputValue.replace(/\D/g, "");
      applyDigits(digits.slice(0, before - 1) + digits.slice(before), before - 1);
      return;
    }

    // Delete right before a slash deletes the digit after the slash.
    if (e.key === "Delete" && !hasSelection && inputValue.charAt(start) === "/") {
      e.preventDefault();
      const before = countDigits(inputValue.slice(0, start));
      const digits = inputValue.replace(/\D/g, "");
      applyDigits(digits.slice(0, before) + digits.slice(before + 1), before);
      return;
    }

    if (e.key === "Enter") {
      const parsed = parseAcceptable(inputValue);
      if (parsed) {
        onChange(parsed);
        setInputValue(formatBSDate(parsed));
        onClosePicker();
      } else {
        setInputValue(formattedValue);
      }
      return;
    }

    if (e.key === "ArrowDown" && !isPickerOpen) {
      e.preventDefault();
      onOpenPicker();
    }
  };

  const handleBlur = () => {
    const parsed = parseAcceptable(inputValue);
    // Invalid or incomplete text reverts to the committed value.
    setInputValue(parsed ? formatBSDate(parsed) : formattedValue);
  };

  const isComplete = inputValue.length === 10;
  const isInvalid = isComplete && !parseAcceptable(inputValue);

  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        placeholder={locale === "np" ? "वर्ष/महिना/गते" : "YYYY/MM/DD"}
        value={locale === "np" ? toDevanagariDigits(inputValue) : inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onClick={onOpenPicker}
        maxLength={10}
        className="w-full border border-border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-foreground bg-background placeholder-muted-foreground font-mono"
        aria-label="Date Input (BS)"
        aria-invalid={isInvalid || undefined}
        role={hasPopup ? "combobox" : undefined}
        aria-expanded={hasPopup ? isPickerOpen : undefined}
        aria-haspopup={hasPopup ? "dialog" : undefined}
      />
      <Calendar className="absolute left-3 text-gray-400 dark:text-gray-500 w-5 h-5 pointer-events-none" />
    </div>
  );
});

export default BSDatePickerInput;
