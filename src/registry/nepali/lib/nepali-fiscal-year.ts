import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  BS_MONTHS,
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  getDaysInBSMonth,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"

// Nepal's fiscal year runs from 1 Shrawan to the end of Asar. It is identified
// here by the year it starts in: 2083 is fiscal year 2083/84.

/** Local midnight of the first and the last day. Both days are included. */
export interface FiscalPeriod {
  from: Date
  to: Date
}

export type FiscalUnit = "year" | "quarter" | "month"

export const FIRST_FISCAL_YEAR = BS_MIN_YEAR
export const LAST_FISCAL_YEAR = BS_MAX_YEAR - 1

const MONTHS_IN: Record<FiscalUnit, number> = { year: 12, quarter: 3, month: 1 }

/** BS year and month of the fiscal year's nth month, counting from 0. */
function fiscalMonth(year: number, index: number) {
  return { year: index < 9 ? year : year + 1, month: (index + 3) % 12 }
}

/**
 * The year, or its nth quarter or month, counting from 1: `("quarter", 2083, 1)`
 * is Shrawan to Aswin 2083. Null if it doesn't exist or isn't supported.
 */
export function getFiscalPeriod(
  unit: FiscalUnit,
  year: number,
  n = 1
): FiscalPeriod | null {
  const length = MONTHS_IN[unit]
  if (!Number.isInteger(n) || n < 1 || n * length > 12) return null
  if (!(year >= FIRST_FISCAL_YEAR && year <= LAST_FISCAL_YEAR)) return null

  const last = fiscalMonth(year, n * length - 1)
  const from = convertBSToAD({ ...fiscalMonth(year, (n - 1) * length), day: 1 })
  const to = convertBSToAD({
    ...last,
    day: getDaysInBSMonth(last.year, last.month) ?? 0,
  })
  return from && to && { from, to }
}

/** Fiscal year, quarter and month of a date, or null if out of range. */
export function getFiscalDate(date: Date) {
  const bs = convertADToBS(date)
  if (!bs) return null
  const year = bs.month < 3 ? bs.year - 1 : bs.year
  if (year < FIRST_FISCAL_YEAR || year > LAST_FISCAL_YEAR) return null
  const month = ((bs.month + 9) % 12) + 1
  return { year, quarter: Math.ceil(month / 3), month }
}

/** "2083/84", or "२०८३/८४" in Nepali. */
export function formatFiscalYear(year: number, locale: NepaliLocale = "en") {
  const text = `${year}/${String(year + 1).slice(-2)}`
  return locale === "ne" ? toDevanagariDigits(text) : text
}

export const QUARTERS: Record<NepaliLocale, readonly string[]> = {
  en: ["Q1", "Q2", "Q3", "Q4"],
  ne: ["पहिलो", "दोस्रो", "तेस्रो", "चौथो"],
}

/** Name of the fiscal year's nth month, counting from 1 (Shrawan). */
export function fiscalMonthName(n: number, locale: NepaliLocale = "en") {
  return BS_MONTHS[locale][(n + 2) % 12]
}

/**
 * "FY 2083/84", "Q1 2083/84" or "Shrawan 2083" when the dates are exactly that
 * period, and the two dates otherwise.
 */
export function formatFiscalPeriod(
  { from, to }: FiscalPeriod,
  locale: NepaliLocale = "en"
): string {
  const start = getFiscalDate(from)
  if (start) {
    const { year, quarter, month } = start
    const is = (unit: FiscalUnit, n: number) => {
      const period = getFiscalPeriod(unit, year, n)
      return period !== null && isSamePeriod(period, { from, to })
    }
    const name = formatFiscalYear(year, locale)
    if (is("year", 1)) return `${locale === "ne" ? "आ.व." : "FY"} ${name}`
    if (is("quarter", quarter)) {
      const label = QUARTERS[locale][quarter - 1]
      return locale === "ne" ? `${label} त्रैमास ${name}` : `${label} ${name}`
    }
    if (is("month", month)) {
      return formatBSDate(from, locale === "ne" ? "y MMMM" : "MMMM y", locale)
    }
  }
  return [from, to]
    .map((date) => formatBSDate(date, "LLL dd, y", locale))
    .join(" - ")
}

/** Whether two periods cover the same days, whatever their time of day. */
export function isSamePeriod(a: FiscalPeriod, b: FiscalPeriod) {
  return (
    a.from.toDateString() === b.from.toDateString() &&
    a.to.toDateString() === b.to.toDateString()
  )
}
