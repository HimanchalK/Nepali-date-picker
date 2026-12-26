import { fireEvent, render, screen, act } from "@testing-library/react"

import { convertBSToAD, formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { getPresetRange, trimRange, type RangePreset } from "@/registry/nepali/lib/nepali-date-ranges"
import { NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"

const bs = (year: number, month: number, day: number) => convertBSToAD({ year, month: month - 1, day })!
const show = (range?: { from?: Date; to?: Date } | null) =>
  range && [range.from, range.to].map((date) => formatBSDate(date, "yyyy-MM-dd")).join(" ")

afterEach(() => act(async () => {}))

describe("getPresetRange", () => {
  const today = new Date(2026, 11, 26, 15, 30) // 2083-09-11
  it.each<[RangePreset, string]>([
    ["today", "2083-09-11 2083-09-11"], ["yesterday", "2083-09-10 2083-09-10"], ["last-7-days", "2083-09-05 2083-09-11"],
    ["last-30-days", "2083-08-11 2083-09-11"], ["this-month", "2083-09-01 2083-09-30"], ["last-month", "2083-08-01 2083-08-29"],
    ["this-fiscal-year", "2083-04-01 2084-03-32"], ["last-fiscal-year", "2082-04-01 2083-03-32"],
  ])("%s", (preset, days) => expect(show(getPresetRange(preset, today))).toBe(days))

  it("covers exactly 30 days, from midnight", () => {
    const { from, to } = getPresetRange("last-30-days", today)!
    expect(Math.round((to.getTime() - from.getTime()) / 86_400_000)).toBe(29)
    expect([from.getHours(), to.getHours()]).toEqual([0, 0])
  })
  it("crosses the new year, both the BS and the fiscal one", () => {
    expect(show(getPresetRange("last-month", bs(2083, 1, 1)))).toMatch(/^2082-12-01 2082-12-/)
    expect(show(getPresetRange("this-fiscal-year", bs(2083, 3, 32)))).toMatch(/^2082-04-01/)
    expect(show(getPresetRange("this-fiscal-year", bs(2083, 4, 1)))).toMatch(/^2083-04-01/)
  })
  it("gives null outside the calendar", () => {
    expect(getPresetRange("last-month", bs(1975, 1, 5))).toBeNull()
    expect(getPresetRange("this-month", new Date(2060, 0, 1))).toBeNull()
  })
})

it("trims the days that can't be chosen", () => {
  const month = { from: bs(2083, 9, 1), to: bs(2083, 9, 30) }
  expect(show(trimRange(month, (date) => date > bs(2083, 9, 11)))).toBe("2083-09-01 2083-09-11")
  expect(trimRange(month, () => true)).toBeNull()
})

describe("shortcuts", () => {
  const open = () => fireEvent.click(screen.getByRole("button"))
  const button = (name: string) => screen.getByRole("button", { name })
  const today = bs(2083, 9, 11)

  it("aren't there unless asked for", () => {
    render(<NepaliDateRangePicker />)
    open()
    expect(screen.queryByRole("group", { name: "Shortcuts" })).toBeNull()
  })

  it("choose a range, close, and show which was chosen", () => {
    const onValueChange = jest.fn()
    render(<NepaliDateRangePicker shortcuts today={today} onValueChange={onValueChange} />)
    open()
    fireEvent.click(button("This month"))
    expect(show(onValueChange.mock.calls[0][0])).toBe("2083-09-01 2083-09-30")
    expect(screen.queryByRole("grid")).toBeNull()
    expect(screen.getByRole("button")).toHaveTextContent("Pou 01, 2083 - Pou 30, 2083")
    open()
    expect(button("This month")).toHaveAttribute("aria-pressed", "true")
    expect(button("Last 30 days")).toHaveAttribute("aria-pressed", "false")
  })

  it("leave off disabled days, and can't be used if none are left", () => {
    const onValueChange = jest.fn()
    render(
      <NepaliDateRangePicker shortcuts={["this-fiscal-year", "last-month"]} locale="ne" today={today} disabled={[{ after: today }, { before: bs(2083, 9, 1) }]} onValueChange={onValueChange} />
    )
    open()
    expect(button("गत महिना")).toBeDisabled()
    fireEvent.click(button("चालु आर्थिक वर्ष"))
    expect(show(onValueChange.mock.calls[0][0])).toBe("2083-09-01 2083-09-11")
  })

  it("take your own ranges", () => {
    const onValueChange = jest.fn()
    render(<NepaliDateRangePicker today={today} shortcuts={[{ label: "First term", range: () => ({ from: bs(2083, 1, 5), to: bs(2083, 4, 30) }) }]} onValueChange={onValueChange} />)
    open()
    fireEvent.click(button("First term"))
    expect(show(onValueChange.mock.calls[0][0])).toBe("2083-01-05 2083-04-30")
  })
})
