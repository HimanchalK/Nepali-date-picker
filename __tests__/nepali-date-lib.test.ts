import { TZDate } from "react-day-picker"

import { convertADToBS, convertBSToAD, formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"

const lib = nepaliDateLib as Required<typeof nepaliDateLib>
const bs = (year: number, month: number, day: number) => convertBSToAD({ year, month: month - 1, day })!
const show = (date: Date) => formatBSDate(date, "yyyy-MM-dd")

it("adds months and years, clamping to the length of the month", () => {
  expect(show(lib.addMonths(bs(2081, 2, 32), 1))).toBe("2081-03-31")
  expect(show(lib.addMonths(bs(2081, 12, 1), 1))).toBe("2082-01-01")
  expect(show(lib.addMonths(bs(2081, 1, 1), -1))).toBe("2080-12-01")
  expect(show(lib.addYears(bs(2081, 5, 10), 2))).toBe("2083-05-10")
})

it("finds month and year boundaries", () => {
  const date = bs(2083, 6, 10)
  expect(show(lib.startOfMonth(date))).toBe("2083-06-01")
  expect(show(lib.endOfMonth(date))).toBe("2083-06-31")
  expect(show(lib.startOfYear(date))).toBe("2083-01-01")
  expect(show(lib.endOfYear(date))).toBe("2083-12-30")
})

it("reads and writes month and year", () => {
  const date = bs(2081, 2, 32)
  expect([lib.getYear(date), lib.getMonth(date)]).toEqual([2081, 1])
  expect(show(lib.setMonth(date, 5))).toBe("2081-06-30")
  expect(show(lib.setYear(date, 2083))).toBe("2083-02-31")
})

it("compares months and lists intervals", () => {
  expect(lib.isSameMonth(bs(2081, 1, 1), bs(2081, 1, 31))).toBe(true)
  expect(lib.isSameMonth(bs(2081, 1, 31), bs(2081, 2, 1))).toBe(false)
  expect(lib.isSameYear(bs(2081, 12, 31), bs(2082, 1, 1))).toBe(false)
  expect(lib.differenceInCalendarMonths(bs(2082, 2, 1), bs(2081, 1, 31))).toBe(13)
  const year = { start: bs(2081, 1, 1), end: bs(2081, 12, 31) }
  expect(lib.eachMonthOfInterval(year).map((d) => d && convertADToBS(d)!.month)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
  expect(lib.eachYearOfInterval({ start: bs(2080, 5, 1), end: bs(2082, 1, 1) }).map(show)).toEqual(["2080-01-01", "2081-01-01", "2082-01-01"])
})

it("numbers weeks from the one containing 1 Baishakh", () => {
  expect(lib.getWeek(bs(2081, 1, 1))).toBe(1) // Saturday, so week 1 is one day long
  expect(lib.getWeek(bs(2081, 1, 2))).toBe(2)
  expect(lib.getWeek(bs(2080, 12, 30))).toBe(1)
})

it("stops just outside the supported range", () => {
  const beyond = lib.addMonths(bs(2100, 12, 1), 5)
  expect(+beyond).toBeGreaterThan(+lib.endOfMonth(bs(2100, 12, 1)) - 1)
  expect(lib.differenceInCalendarMonths(beyond, bs(2100, 12, 1))).toBe(1)
  expect(show(lib.startOfMonth(new Date(2090, 0, 1)))).toBe("2100-12-01")
  expect(show(lib.startOfMonth(new Date(1800, 0, 1)))).toBe("1975-01-01")
})

it("keeps the time of day and the time zone", () => {
  const next = lib.addMonths(new Date(2024, 3, 13, 14, 30), 1)
  expect([next.getHours(), next.getMinutes()]).toEqual([14, 30])

  // Already 13 April in Kathmandu, still the 12th in UTC.
  const kathmandu = new TZDate("2024-04-12T20:00:00Z", "Asia/Kathmandu")
  expect(show(kathmandu)).toBe("2081-01-01")
  const start = lib.startOfMonth(lib.addMonths(kathmandu, 1))
  expect(start).toBeInstanceOf(TZDate)
  expect(show(start)).toBe("2081-02-01")
  expect(start.toISOString()).toContain("+05:45")
})
