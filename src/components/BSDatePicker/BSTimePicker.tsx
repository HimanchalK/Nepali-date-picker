"use client";
// src/components/BSDatePicker/BSTimePicker.tsx
import React, { useState, useRef } from "react";
import { useOnChange } from "./hooks";

interface TimePickerProps {
  value: { hour: number; minute: number };
  onChange: (time: { hour: number; minute: number }) => void;
}

/** 24h hour/minute -> 12h display strings. */
export function to12h(hour24: number, minute: number): { hour: string; minute: string; ampm: "AM" | "PM" } {
  const ampm = hour24 >= 12 ? "PM" : "AM";
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour: String(h), minute: String(minute).padStart(2, "0"), ampm };
}

/** 12h display values -> 24h hour. */
export function to24h(hour12: number, ampm: "AM" | "PM"): number {
  const h = hour12 % 12;
  return ampm === "PM" ? h + 12 : h;
}

const BSTimePicker: React.FC<TimePickerProps> = ({ value, onChange }) => {
  const initial = to12h(value.hour, value.minute);
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [ampm, setAmpm] = useState<"AM" | "PM">(initial.ampm);

  const hourInputRef = useRef<HTMLInputElement>(null);
  const minuteInputRef = useRef<HTMLInputElement>(null);

  // Sync from props
  useOnChange(`${value.hour}:${value.minute}`, () => {
    const next = to12h(value.hour, value.minute);
    setHour(next.hour);
    setMinute(next.minute);
    setAmpm(next.ampm);
  });

  const emitChange = (newHour: string, newMinute: string, newAmpm: "AM" | "PM") => {
    let h = parseInt(newHour) || 12;
    let m = parseInt(newMinute) || 0;

    // Clamp values
    if (h < 1) h = 1;
    if (h > 12) h = 12;
    if (m < 0) m = 0;
    if (m > 59) m = 59;

    onChange({ hour: to24h(h, newAmpm), minute: m });
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 2);
    setHour(val);
  };

  const handleHourBlur = () => {
    let h = parseInt(hour) || 12;
    if (h < 1) h = 1;
    if (h > 12) h = 12;
    setHour(h.toString());
    emitChange(h.toString(), minute, ampm);
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 2);
    setMinute(val);
  };

  const handleMinuteBlur = () => {
    let m = parseInt(minute) || 0;
    if (m < 0) m = 0;
    if (m > 59) m = 59;
    setMinute(m.toString().padStart(2, "0"));
    emitChange(hour, m.toString(), ampm);
  };

  const handleAmpmToggle = (newAmpm: "AM" | "PM") => {
    setAmpm(newAmpm);
    emitChange(hour, minute, newAmpm);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, type: "hour" | "minute") => {
    const currentVal = type === "hour" ? parseInt(hour) || 0 : parseInt(minute) || 0;
    let newVal = currentVal;

    if (e.key === "ArrowUp") {
      e.preventDefault();
      newVal = currentVal + 1;
      if (type === "hour") {
        if (newVal > 12) newVal = 1;
        setHour(newVal.toString());
        emitChange(newVal.toString(), minute, ampm);
      } else {
        if (newVal > 59) newVal = 0;
        setMinute(newVal.toString().padStart(2, "0"));
        emitChange(hour, newVal.toString(), ampm);
      }
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      newVal = currentVal - 1;
      if (type === "hour") {
        if (newVal < 1) newVal = 12;
        setHour(newVal.toString());
        emitChange(newVal.toString(), minute, ampm);
      } else {
        if (newVal < 0) newVal = 59;
        setMinute(newVal.toString().padStart(2, "0"));
        emitChange(hour, newVal.toString(), ampm);
      }
    }

    // Tab to next field
    if (e.key === "Tab" && !e.shiftKey && type === "hour") {
      // Let it flow naturally
    }
  };

  const inputClass =
    "w-12 text-center bg-background border border-border rounded-lg px-2 py-2 text-xl font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow";

  const ampmBtnClass = (selected: boolean) =>
    `px-3 py-2 font-bold text-sm rounded-lg transition-all ${
      selected
        ? "bg-primary text-primary-foreground shadow-md"
        : "bg-muted text-muted-foreground hover:bg-accent"
    }`;

  return (
    <div className="border-t border-border bg-gradient-to-b from-muted to-background rounded-b-xl p-4 mt-2">
      <div className="flex items-center justify-center gap-2">
        {/* Hour Input */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500 mb-1">Hour</span>
          <input
            ref={hourInputRef}
            type="text"
            inputMode="numeric"
            value={hour}
            onChange={handleHourChange}
            onBlur={handleHourBlur}
            onKeyDown={(e) => handleKeyDown(e, "hour")}
            className={inputClass}
            aria-label="Hour"
          />
        </div>

        <span className="text-2xl font-bold text-gray-400 dark:text-gray-500 mt-4">:</span>

        {/* Minute Input */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500 mb-1">Min</span>
          <input
            ref={minuteInputRef}
            type="text"
            inputMode="numeric"
            value={minute}
            onChange={handleMinuteChange}
            onBlur={handleMinuteBlur}
            onKeyDown={(e) => handleKeyDown(e, "minute")}
            className={inputClass}
            aria-label="Minute"
          />
        </div>

        {/* AM/PM Toggle */}
        <div className="flex flex-col items-center ml-2">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500 mb-1">Period</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => handleAmpmToggle("AM")}
              className={ampmBtnClass(ampm === "AM")}
            >
              AM
            </button>
            <button
              type="button"
              onClick={() => handleAmpmToggle("PM")}
              className={ampmBtnClass(ampm === "PM")}
            >
              PM
            </button>
          </div>
        </div>
      </div>

      {/* Hint */}
      <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 mt-3">
        Type or use ↑↓ arrows
      </p>
    </div>
  );
};

export default BSTimePicker;
