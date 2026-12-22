"use client"

import * as React from "react"
import { enUS } from "date-fns/locale"
import type { Labels } from "react-day-picker"

import { Calendar } from "@/components/ui/calendar"
import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  convertBSToAD,
  formatBSDate,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"

type CalendarProps = React.ComponentProps<typeof Calendar>

// Omit on each member, so `selected` and `onSelect` still follow `mode`.
type WithoutLocale<T> = T extends unknown ? Omit<T, "locale" | "dateLib"> : never

export type NepaliCalendarProps = WithoutLocale<CalendarProps> & {
  /** Language of the calendar: English or Nepali. */
  locale?: NepaliLocale
}

const FIRST_MONTH = convertBSToAD({ year: BS_MIN_YEAR, month: 0, day: 1 })!
const LAST_MONTH = convertBSToAD({ year: BS_MAX_YEAR, month: 11, day: 1 })!

/** Only the code is read (by nepaliDateLib and for the `lang` attribute). */
const NE_LOCALE = { ...enUS, code: "ne" }

const NE_LABELS: Partial<Labels> = {
  labelDayButton: (date, modifiers) =>
    (modifiers.today ? "आज, " : "") +
    formatBSDate(date, "PPPP", "ne") +
    (modifiers.selected ? ", चयन गरिएको" : ""),
  labelGridcell: (date, modifiers) =>
    (modifiers?.today ? "आज, " : "") + formatBSDate(date, "PPPP", "ne"),
  labelMonthDropdown: () => "महिना छान्नुहोस्",
  labelYearDropdown: () => "वर्ष छान्नुहोस्",
  labelNext: () => "अर्को महिना",
  labelPrevious: () => "अघिल्लो महिना",
}

/**
 * The shadcn/ui Calendar in Bikram Sambat. Takes the same props and works with
 * the same Date objects; only what is displayed is in BS.
 */
export function NepaliCalendar({
  locale = "en",
  formatters,
  labels,
  ...props
}: NepaliCalendarProps) {
  const isNepali = locale === "ne"
  // With a year dropdown, DayPicker picks its own default (the last 100 years).
  const hasYearDropdown =
    props.captionLayout === "dropdown" ||
    props.captionLayout === "dropdown-years"

  return (
    <Calendar
      startMonth={hasYearDropdown ? undefined : FIRST_MONTH}
      endMonth={hasYearDropdown ? undefined : LAST_MONTH}
      {...(props as CalendarProps)}
      dateLib={nepaliDateLib}
      locale={isNepali ? NE_LOCALE : enUS}
      numerals={isNepali ? "deva" : "latn"}
      labels={isNepali ? { ...NE_LABELS, ...labels } : labels}
      formatters={{
        formatMonthDropdown: (date) => formatBSDate(date, "MMM", locale),
        ...formatters,
      }}
    />
  )
}
