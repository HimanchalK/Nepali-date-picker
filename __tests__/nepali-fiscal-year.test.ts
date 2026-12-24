import { formatBSDate } from "@/registry/nepali/lib/nepali-date"
import {
  FIRST_FISCAL_YEAR,
  LAST_FISCAL_YEAR,
  formatFiscalPeriod,
  formatFiscalYear,
  getFiscalDate,
  getFiscalPeriod,
} from "@/registry/nepali/lib/nepali-fiscal-year"

const ad = (y: number, m: number, d: number) => new Date(y, m - 1, d)

it("starts the fiscal year on 1 Shrawan", () => {
  expect(getFiscalPeriod("year", 2083)).toEqual({ from: ad(2026, 7, 17), to: ad(2027, 7, 16) })
  expect(getFiscalDate(ad(2026, 7, 16))).toEqual({ year: 2082, quarter: 4, month: 12 })
  expect(getFiscalDate(ad(2026, 7, 17))).toEqual({ year: 2083, quarter: 1, month: 1 })
  expect(getFiscalDate(new Date(2026, 11, 24, 23, 59))).toEqual({ year: 2083, quarter: 2, month: 6 })
})

it("splits every year into quarters and months without gaps", () => {
  const nextDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  for (let year = FIRST_FISCAL_YEAR; year <= LAST_FISCAL_YEAR; year++) {
    const whole = getFiscalPeriod("year", year)!
    for (const [unit, count] of [["quarter", 4], ["month", 12]] as const) {
      const parts = Array.from({ length: count }, (_, i) => getFiscalPeriod(unit, year, i + 1)!)
      expect(parts[0].from).toEqual(whole.from)
      expect(parts[count - 1].to).toEqual(whole.to)
      parts.slice(1).forEach((part, i) => expect(part.from).toEqual(nextDay(parts[i].to)))
      parts.forEach((part, i) => expect(getFiscalDate(part.to)).toMatchObject({ year, [unit]: i + 1 }))
    }
  }
})

it("returns null for periods that don't exist or aren't supported", () => {
  expect(getFiscalPeriod("year", FIRST_FISCAL_YEAR - 1)).toBeNull()
  expect(getFiscalPeriod("year", LAST_FISCAL_YEAR + 1)).toBeNull()
  expect(getFiscalPeriod("year", 2083.5)).toBeNull()
  expect(getFiscalPeriod("quarter", 2083, 5)).toBeNull()
  expect(getFiscalPeriod("month", 2083, 0)).toBeNull()
  expect(getFiscalDate(ad(1918, 4, 13))).toBeNull()
  expect(getFiscalDate(new Date(NaN))).toBeNull()
})

it("names periods", () => {
  const names = (locale: "en" | "ne") =>
    (["year", "quarter", "month"] as const).map((unit) => formatFiscalPeriod(getFiscalPeriod(unit, 2083)!, locale))
  expect(names("en")).toEqual(["FY 2083/84", "Q1 2083/84", "Shrawan 2083"])
  expect(names("ne")).toEqual(["आ.व. २०८३/८४", "पहिलो त्रैमास २०८३/८४", "२०८३ श्रावण"])
  expect(formatFiscalYear(2099)).toBe("2099/00")

  const from = ad(2026, 7, 17)
  expect(formatFiscalPeriod({ from, to: ad(2026, 7, 18) })).toBe(`${formatBSDate(from, "LLL dd, y")} - Shr 02, 2083`)
})
