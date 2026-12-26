import {
  convertADToBS,
  convertBSToAD,
  getDaysInBSMonth,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  getFiscalDate,
  getFiscalPeriod,
} from "@/registry/nepali/lib/nepali-fiscal-year"

/** Local midnight of the first and the last day. Both days are included. */
export interface NepaliDateRange {
  from: Date
  to: Date
}

export const RANGE_PRESETS = {
  today: { en: "Today", ne: "आज" },
  yesterday: { en: "Yesterday", ne: "हिजो" },
  "last-7-days": { en: "Last 7 days", ne: "पछिल्लो ७ दिन" },
  "last-30-days": { en: "Last 30 days", ne: "पछिल्लो ३० दिन" },
  "this-month": { en: "This month", ne: "यो महिना" },
  "last-month": { en: "Last month", ne: "गत महिना" },
  "this-fiscal-year": { en: "This fiscal year", ne: "चालु आर्थिक वर्ष" },
  "last-fiscal-year": { en: "Last fiscal year", ne: "गत आर्थिक वर्ष" },
} satisfies Record<string, Record<NepaliLocale, string>>

export type RangePreset = keyof typeof RANGE_PRESETS

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** A whole BS month, `offset` months from the one of a date. */
function monthOf(date: Date, offset: number): NepaliDateRange | null {
  const bs = convertADToBS(date)
  if (!bs) return null
  const index = bs.year * 12 + bs.month + offset
  const [year, month] = [Math.floor(index / 12), index % 12]
  const from = convertBSToAD({ year, month, day: 1 })
  const to = convertBSToAD({ year, month, day: getDaysInBSMonth(year, month) ?? 0 })
  return from && to && { from, to }
}

/**
 * The days a preset stands for. Months and fiscal years are whole, in the BS
 * calendar: "this-month" goes on to the last day of the month. "last-30-days"
 * ends today. Null outside the supported years.
 */
export function getPresetRange(
  preset: RangePreset,
  today: Date = new Date()
): NepaliDateRange | null {
  switch (preset) {
    case "today":
      return { from: addDays(today, 0), to: addDays(today, 0) }
    case "yesterday":
      return { from: addDays(today, -1), to: addDays(today, -1) }
    case "last-7-days":
      return { from: addDays(today, -6), to: addDays(today, 0) }
    case "last-30-days":
      return { from: addDays(today, -29), to: addDays(today, 0) }
    case "this-month":
      return monthOf(today, 0)
    case "last-month":
      return monthOf(today, -1)
    case "this-fiscal-year":
    case "last-fiscal-year": {
      const year = getFiscalDate(today)?.year
      if (year === undefined) return null
      return getFiscalPeriod(
        "year",
        preset === "this-fiscal-year" ? year : year - 1
      )
    }
  }
}

/**
 * Takes the days off both ends of a range that can't be chosen, such as those
 * after today. Null if none are left.
 */
export function trimRange(
  { from, to }: NepaliDateRange,
  isDisabled: (date: Date) => boolean
): NepaliDateRange | null {
  while (from <= to && isDisabled(from)) from = addDays(from, 1)
  while (from <= to && isDisabled(to)) to = addDays(to, -1)
  return from <= to ? { from, to } : null
}
