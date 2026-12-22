import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  getDaysInBSMonth,
  parseBSDate,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-date"
import { BS_MONTH_DAYS } from "@/registry/nepali/lib/nepali-date-data"

const ad = (y: number, m: number, d: number) => new Date(y, m - 1, d)
const bs = (year: number, month: number, day: number) => ({ year, month: month - 1, day })

describe("data", () => {
  it("has 12 months of 29 to 32 days in years of 365 or 366 days", () => {
    const odd: number[] = []
    BS_MONTH_DAYS.forEach((months, i) => {
      expect(months).toHaveLength(12)
      expect(months.every((d) => d >= 29 && d <= 32)).toBe(true)
      const total = months.reduce((a, b) => a + b)
      if (total !== 365 && total !== 366) odd.push(BS_MIN_YEAR + i)
    })
    // 2096 really is published with 364 days (checked against Hamro Patro).
    expect(odd).toEqual([2096])
  })
})

describe("conversion", () => {
  // Published dates that pin the table to the real calendar.
  it.each([
    [bs(1975, 1, 1), ad(1918, 4, 13)],
    [bs(2000, 1, 1), ad(1943, 4, 14)],
    [bs(2070, 1, 1), ad(2013, 4, 14)],
    [bs(2080, 1, 1), ad(2023, 4, 14)],
    [bs(2081, 1, 1), ad(2024, 4, 13)],
    [bs(2081, 6, 26), ad(2024, 10, 12)], // Vijaya Dashami
    [bs(2082, 1, 1), ad(2025, 4, 14)],
    [bs(2083, 1, 1), ad(2026, 4, 14)],
    [bs(2083, 9, 7), ad(2026, 12, 22)],
    [bs(2083, 10, 1), ad(2027, 1, 15)], // Maghe Sankranti
  ])("%j", (bsDate, adDate) => {
    expect(convertADToBS(adDate)).toEqual(bsDate)
    expect(convertBSToAD(bsDate)).toEqual(adDate)
  })

  it("round-trips every supported day, in order", () => {
    const utc = new Date(Date.UTC(1918, 3, 13))
    let days = 0
    BS_MONTH_DAYS.forEach((months, i) =>
      months.forEach((length, month) => {
        for (let day = 1; day <= length; day++, days++) {
          const local = new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
          // Some zones skipped a whole day (Kiribati, 31 December 1994).
          if (local.getDate() === utc.getUTCDate()) {
            const date = { year: BS_MIN_YEAR + i, month, day }
            if (+convertBSToAD(date)! !== +local) throw new Error(JSON.stringify(date))
            const back = convertADToBS(local)!
            if (back.year !== date.year || back.month !== month || back.day !== day)
              throw new Error(`${local} -> ${JSON.stringify(back)}`)
          }
          utc.setUTCDate(utc.getUTCDate() + 1)
        }
      })
    )
    expect(days).toBeGreaterThan(45_000)
  })

  it("ignores the time of day", () => {
    expect(convertADToBS(new Date(2024, 3, 13, 23, 59, 59))).toEqual(bs(2081, 1, 1))
  })

  it("returns null for invalid and out-of-range dates", () => {
    const first = convertBSToAD(bs(BS_MIN_YEAR, 1, 1))!
    first.setDate(first.getDate() - 1)
    const last = convertBSToAD(bs(BS_MAX_YEAR, 12, getDaysInBSMonth(BS_MAX_YEAR, 11)!))!
    last.setDate(last.getDate() + 1)
    for (const date of [first, last, new Date(NaN)]) expect(convertADToBS(date)).toBeNull()

    for (const date of [
      bs(2081, 1, 32), bs(2081, 1, 0), bs(2081, 1, 1.5), bs(2081, 13, 1), bs(2081, 0, 1),
      bs(BS_MIN_YEAR - 1, 1, 1), bs(BS_MAX_YEAR + 1, 1, 1),
    ])
      expect(convertBSToAD(date)).toBeNull()
  })
})

describe("formatBSDate", () => {
  const date = new Date(2024, 3, 13, 14, 5) // Saturday, 1 Baishakh 2081

  it.each([
    ["PPP", "Baishakh 1st, 2081"],
    ["PPPP", "Saturday, Baishakh 1st, 2081"],
    ["LLL dd, y", "Bai 01, 2081"],
    ["yyyy-MM-dd HH:mm", "2081-01-01 14:05"],
    ["yy/M/d", "81/1/1"],
    ["cccccc", "Sa"],
    ["'BS' y ''d''", "BS 2081 '1'"],
  ])("%s", (pattern, expected) => {
    expect(formatBSDate(date, pattern)).toBe(expected)
  })

  it("formats in Nepali", () => {
    expect(formatBSDate(date, "PPPP", "ne")).toBe("२०८१ वैशाख १, शनिबार")
    expect(formatBSDate(date, "cccccc", "ne")).toBe("श")
  })

  it("uses the right ordinal suffixes", () => {
    const suffixes = [2, 3, 4, 11, 12, 13, 21, 22, 23, 30, 31].map((day) =>
      formatBSDate(convertBSToAD(bs(2081, 1, day)), "do")
    )
    expect(suffixes.join(" ")).toBe("2nd 3rd 4th 11th 12th 13th 21st 22nd 23rd 30th 31st")
  })

  it("returns an empty string when there is no BS date", () => {
    expect([undefined, null, new Date(NaN), ad(1900, 1, 1)].map((d) => formatBSDate(d))).toEqual(["", "", "", ""])
  })
})

describe("parseBSDate", () => {
  it.each(["2081-01-15", "2081/1/15", " २०८१-०१-१५ "])("accepts %j", (text) => {
    expect(parseBSDate(text)).toEqual(ad(2024, 4, 27))
  })
  it.each(["", "2081", "2081-01-32", "2081-13-01", "1900-01-01", "2081-01-15x"])("rejects %j", (text) => {
    expect(parseBSDate(text)).toBeNull()
  })
})

it("converts digits", () => expect(toDevanagariDigits("2081/9")).toBe("२०८१/९"))
