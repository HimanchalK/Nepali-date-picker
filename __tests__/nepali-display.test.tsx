import { act, render, screen } from "@testing-library/react"
import { hydrateRoot } from "react-dom/client"

import { formatCompactAmount } from "@/registry/nepali/lib/nepali-amount"
import { convertBSToAD, formatBSDate, inTimeZone } from "@/registry/nepali/lib/nepali-date"
import { formatRelativeTime, readDate } from "@/registry/nepali/lib/nepali-relative-time"
import { NepaliAmount, NepaliDate } from "@/registry/nepali/ui/nepali-display"
import { NepaliRelativeTime } from "@/registry/nepali/ui/nepali-relative-time"

const MINUTE = 60_000
const HOUR = 60 * MINUTE

describe("formatCompactAmount", () => {
  it.each([
    [1234567, "12.35 lakh"], [32500000, "3.25 crore"], [45000, "45 thousand"], [999, "999"], [0, "0"], [999.5, "999.50"],
    [9999999, "1 crore"], [99999, "1 lakh"], [100000, "1 lakh"], [-250000, "-2.5 lakh"], [1e9, "1 arab"], [2.5e11, "2.5 kharab"],
    [null, ""], [NaN, ""], [1e15, ""], [9e12, "90 kharab"],
  ])("writes %s as %s", (value, text) => expect(formatCompactAmount(value)).toBe(text))
  it("in Nepali, with other decimals", () => {
    expect(formatCompactAmount(1234567, "ne")).toBe("१२.३५ लाख")
    expect(formatCompactAmount(1234567, "en", 0)).toBe("12 lakh")
  })
})

describe("readDate", () => {
  const shown = (value: Parameters<typeof readDate>[0], zone?: string) => formatBSDate(readDate(value, zone)?.local, "yyyy-MM-dd HH:mm")
  it("reads a day as that day, and a moment by Nepal's clock", () => {
    expect(shown("2024-04-27")).toBe("2081-01-15 00:00")
    expect(shown("2024-04-26T18:14:59Z")).toBe("2081-01-14 23:59")
    expect(shown("2024-04-26T18:15:00.000Z")).toBe("2081-01-15 00:00")
    expect(shown("2024-04-26T18:15:00+00:00")).toBe("2081-01-15 00:00")
    expect(shown(Date.UTC(2024, 3, 26, 18, 15))).toBe("2081-01-15 00:00")
    expect(shown("2024-04-27T10:30:00")).toBe("2081-01-15 10:30") // no time zone, so as written
    expect(shown(new Date(2024, 3, 27, 9, 5))).toBe("2081-01-15 09:05")
    expect(shown(new Date(Date.UTC(2024, 3, 26, 18, 15)), "Asia/Kathmandu")).toBe("2081-01-15 00:00")
  })
  it("gives null for anything else", () => {
    for (const value of [null, undefined, "", "soon", "2024-02-30", "2024-13-01", NaN]) expect(readDate(value)).toBeNull()
  })
  it("reads midnight as 0, not 24", () =>
    expect(inTimeZone(new Date(Date.UTC(2024, 3, 26, 18, 15)), "Asia/Kathmandu").getHours()).toBe(0))
})

describe("formatRelativeTime", () => {
  const now = "2026-12-26T06:00:00Z" // 11:45 in Nepal
  const at = (ms: number) => new Date(Date.parse(now) + ms).toISOString()
  it.each([
    [-20_000, "just now", "भर्खरै"], [20_000, "just now", "भर्खरै"],
    [-MINUTE, "1 minute ago", "१ मिनेट अघि"], [-59 * MINUTE, "59 minutes ago", "५९ मिनेट अघि"],
    [-HOUR, "1 hour ago", "१ घण्टा अघि"], [2 * HOUR, "in 2 hours", "२ घण्टा पछि"], [-23 * HOUR, "23 hours ago", "२३ घण्टा अघि"],
    [-25 * HOUR, "yesterday", "हिजो"], [25 * HOUR, "tomorrow", "भोलि"], [-72 * HOUR, "3 days ago", "३ दिन अघि"],
    [-7 * 24 * HOUR, "1 week ago", "१ हप्ता अघि"], [-20 * 24 * HOUR, "2 weeks ago", "२ हप्ता अघि"],
    [-65 * 24 * HOUR, "2 months ago", "२ महिना अघि"], [400 * 24 * HOUR, "in 1 year", "१ वर्ष पछि"],
  ])("%s ms is %s", (ms, en, ne) => {
    expect(formatRelativeTime(at(ms), { now })).toBe(en)
    expect(formatRelativeTime(at(ms), { now, locale: "ne" })).toBe(ne)
  })
  it.each([["2026-12-26", "today"], ["2026-12-25", "yesterday"], ["2026-12-27", "tomorrow"], ["2026-12-23", "3 days ago"], ["2027-01-01", "in 6 days"]])(
    "the day %s is %s", (day, text) => expect(formatRelativeTime(day, { now })).toBe(text))
  it("starts a new day at midnight in Nepal", () => {
    expect(formatRelativeTime("2026-12-26", { now: "2026-12-26T18:14:00Z" })).toBe("today")
    expect(formatRelativeTime("2026-12-26", { now: "2026-12-26T18:15:00Z" })).toBe("yesterday")
  })
  it("counts months of the BS calendar, whatever their length", () => {
    for (let month = 1; month < 12; month++) {
      const from = convertBSToAD({ year: 2083, month: month - 1, day: 5 })!
      const to = convertBSToAD({ year: 2083, month, day: 5 })!
      expect(formatRelativeTime(from, { now: to, smallest: "day" })).toBe("1 month ago")
    }
    const from = convertBSToAD({ year: 2080, month: 4, day: 5 })!
    expect(formatRelativeTime(from, { now: convertBSToAD({ year: 2083, month: 4, day: 5 })!, smallest: "day" })).toBe("3 years ago")
    expect(formatRelativeTime(from, { now: convertBSToAD({ year: 2083, month: 4, day: 4 })!, smallest: "day" })).toBe("2 years ago")
  })
  it("works outside the BS calendar, and not without a date", () => {
    expect(formatRelativeTime("1900-01-01", { now })).toBe("126 years ago")
    expect(formatRelativeTime(null)).toBe("")
  })
})

describe("components", () => {
  it("NepaliDate shows a day, its AD date, and a fallback", () => {
    const { container, rerender } = render(<NepaliDate value="2024-04-27" />)
    const time = container.querySelector("time")!
    expect(time).toHaveTextContent(/^Baishakh 15th, 2081$/)
    expect(time).toHaveAttribute("datetime", "2024-04-27")
    expect(time).toHaveAttribute("title", "27 Apr 2024")
    rerender(<NepaliDate value="2024-04-26T18:15:00Z" locale="ne" showGregorian />)
    expect(container).toHaveTextContent("२०८१ वैशाख १५27 Apr 2024")
    expect(container.querySelector("time")).toHaveAttribute("datetime", "2024-04-26T18:15:00.000Z")
    for (const value of [null, undefined, "", "soon", "1900-01-01"]) {
      rerender(<NepaliDate value={value} />)
      expect(container).toHaveTextContent(/^–$/)
    }
  })

  it.each([
    [{ value: 1234567 }, "Rs. 12,34,567"], [{ value: 1234567, locale: "ne" }, "रु. १२,३४,५६७"], [{ value: 1234567, compact: true }, "Rs. 12.35 lakh"],
    [{ value: 500, paisa: true, locale: "ne" }, "रु. ५००.००"], [{ value: 500.5, paisa: true }, "Rs. 500.50"], [{ value: -500 }, "-Rs. 500"],
    [{ value: 500, sign: false }, "500"], [{ value: 0 }, "Rs. 0"], [{ value: null }, "–"], [{ value: undefined, fallback: "none" }, "none"],
  ] as const)("NepaliAmount %j", (props, text) => {
    const { container } = render(<NepaliAmount {...props} />)
    expect(container.textContent).toBe(text)
  })

  it("NepaliRelativeTime keeps up with the clock", () => {
    jest.useFakeTimers({ now: Date.parse("2026-12-26T06:00:00Z") })
    const { container, unmount } = render(<><NepaliRelativeTime value="2026-12-26T05:59:30Z" /> <NepaliRelativeTime value="2026-12-26T05:00:00Z" locale="ne" /></>)
    expect(container).toHaveTextContent("just now १ घण्टा अघि")
    act(() => void jest.advanceTimersByTime(5 * MINUTE))
    expect(container).toHaveTextContent("5 minutes ago १ घण्टा अघि")
    unmount()
    expect(jest.getTimerCount()).toBe(0)
    jest.useRealTimers()
  })

  it("NepaliRelativeTime takes over the date from the server without a complaint", async () => {
    const error = jest.spyOn(console, "error").mockImplementation(() => {})
    const box = document.createElement("div")
    document.body.append(box)
    box.innerHTML = '<time data-slot="nepali-relative-time" dateTime="2024-04-27" title="Baishakh 15th, 2081" class="tabular-nums">Baishakh 15th, 2081</time>'
    await act(async () => void hydrateRoot(box, <NepaliRelativeTime value="2024-04-27" />))
    expect(screen.getByText(/ago$/)).toBeInTheDocument()
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })
})
