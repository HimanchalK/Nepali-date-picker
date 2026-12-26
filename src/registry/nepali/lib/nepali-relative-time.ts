import {
  convertADToBS,
  inTimeZone,
  toDayNumber,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"

export const NEPAL_TIME_ZONE = "Asia/Kathmandu"

/** What APIs and databases send: a Date, a number of milliseconds, or text. */
export type DateValue = Date | number | string

export interface ReadDate {
  /** The moment itself. For a day, its local midnight. */
  moment: Date
  /** Its date and time on the clock it is shown by. */
  local: Date
  /** A day without a time, such as "2024-04-27". */
  isDay: boolean
}

/**
 * Reads a date to show. "2024-04-27" is that day everywhere. Text with a time
 * zone, as in JSON, is a moment, and is shown by Nepal's clock: a server
 * elsewhere would often be a day behind. A Date is read by the local clock, as
 * the pickers write it, unless you name a time zone. Null if it isn't a date.
 */
export function readDate(
  value: DateValue | null | undefined,
  timeZone?: string
): ReadDate | null {
  if (value == null || value === "") return null
  if (typeof value === "string") {
    const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
    if (day) {
      const [year, month, date] = day.slice(1).map(Number)
      const local = new Date(year, month - 1, date)
      // Not the 30th of February.
      if (local.getMonth() !== month - 1) return null
      return { moment: local, local, isDay: true }
    }
  }
  const moment = new Date(value)
  if (Number.isNaN(moment.getTime())) return null
  const hasZone =
    typeof value === "number" ||
    (typeof value === "string" && /(Z|[+-]\d{2}:?\d{2})$/i.test(value.trim()))
  const zone = timeZone ?? (hasZone ? NEPAL_TIME_ZONE : undefined)
  return {
    moment,
    local: zone ? inTimeZone(moment, zone) : moment,
    isDay: false,
  }
}

const WORDS = {
  en: {
    now: "just now",
    today: "today",
    yesterday: "yesterday",
    tomorrow: "tomorrow",
    minute: "minute",
    hour: "hour",
    day: "day",
    week: "week",
    month: "month",
    year: "year",
  },
  ne: {
    now: "भर्खरै",
    today: "आज",
    yesterday: "हिजो",
    tomorrow: "भोलि",
    minute: "मिनेट",
    hour: "घण्टा",
    day: "दिन",
    week: "हप्ता",
    month: "महिना",
    year: "वर्ष",
  },
}

type Unit = "minute" | "hour" | "day" | "week" | "month" | "year"

/** Whole months of the BS calendar between two days, the earlier one first. */
function monthsBetween(from: Date, to: Date) {
  const a = convertADToBS(from)
  const b = convertADToBS(to)
  if (!a || !b) return Math.floor((toDayNumber(to) - toDayNumber(from)) / 30.44)
  const months = (b.year - a.year) * 12 + b.month - a.month
  return b.day < a.day ? months - 1 : months
}

export interface RelativeTimeOptions {
  /** What to count from. The present, by default. */
  now?: DateValue
  locale?: NepaliLocale
  /**
   * The smallest unit. "day" says today, yesterday or "3 days ago", for dates
   * without a time. That is the default for text such as "2024-04-27".
   */
  smallest?: "minute" | "day"
  /** The clock that decides when a day ends. See `readDate`. */
  timeZone?: string
}

/**
 * How long ago or how far ahead: "3 days ago", "३ दिन अघि", "in 2 hours",
 * "२ घण्टा पछि". Months and years are those of the BS calendar. Returns "" if it
 * isn't a date.
 */
export function formatRelativeTime(
  value: DateValue | null | undefined,
  { now = Date.now(), locale = "en", smallest, timeZone }: RelativeTimeOptions = {}
): string {
  const then = readDate(value, timeZone)
  const present = readDate(now)
  if (!then || !present) return ""
  // The present on the same clock as the date. A day has none of its own: it is
  // over when it is over in Nepal.
  const isZoned = then.isDay || then.local !== then.moment
  const zone = timeZone ?? (isZoned ? NEPAL_TIME_ZONE : undefined)
  const today =
    zone && !present.isDay ? inTimeZone(present.moment, zone) : present.moment

  const words = WORDS[locale]
  const write = (count: number, unit: Unit, isPast: boolean) => {
    if (locale === "ne") {
      return `${toDevanagariDigits(count)} ${words[unit]} ${isPast ? "अघि" : "पछि"}`
    }
    const amount = `${count} ${words[unit]}${count === 1 ? "" : "s"}`
    return isPast ? `${amount} ago` : `in ${amount}`
  }

  if ((smallest ?? (then.isDay ? "day" : "minute")) === "minute") {
    const ms = present.moment.getTime() - then.moment.getTime()
    const minutes = Math.floor(Math.abs(ms) / 60_000)
    if (minutes < 1) return words.now
    if (minutes < 60) return write(minutes, "minute", ms > 0)
    if (minutes < 24 * 60) return write(Math.floor(minutes / 60), "hour", ms > 0)
  }

  const days = toDayNumber(today) - toDayNumber(then.local)
  const isPast = days > 0
  const count = Math.abs(days)
  if (count === 0) return words.today
  if (count === 1) return isPast ? words.yesterday : words.tomorrow
  if (count < 7) return write(count, "day", isPast)
  const months = isPast
    ? monthsBetween(then.local, today)
    : monthsBetween(today, then.local)
  if (months < 1) return write(Math.floor(count / 7), "week", isPast)
  if (months < 12) return write(months, "month", isPast)
  return write(Math.floor(months / 12), "year", isPast)
}
