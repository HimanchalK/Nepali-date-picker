import { act, fireEvent, render, screen } from "@testing-library/react"

import { convertBSToAD, formatBSDate, inTimeZone } from "@/registry/nepali/lib/nepali-date"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"

// `pnpm test:tz` runs these east and west of Nepal.
afterEach(() => act(async () => {}))

describe("timeZone", () => {
  it.each(["Asia/Kathmandu", "Pacific/Pago_Pago", "Pacific/Kiritimati"])("keeps the chosen day, and finds today, in %s", (timeZone) => {
    const onSelect = jest.fn()
    render(<NepaliCalendar mode="single" timeZone={timeZone} selected={convertBSToAD({ year: 2081, month: 0, day: 15 })!} defaultMonth={convertBSToAD({ year: 2081, month: 0, day: 1 })!} onSelect={onSelect} />)
    expect(screen.getByRole("button", { name: /selected/ })).toHaveAccessibleName(/Baishakh 15th, 2081/)
    fireEvent.click(screen.getByRole("button", { name: /Baishakh 20th, 2081/ }))
    expect(formatBSDate(onSelect.mock.calls[0][0], "yyyy-MM-dd HH:mm")).toBe("2081-01-20 00:00")
  })
  it("starts on today in that zone", () => {
    render(<NepaliCalendar mode="single" timeZone="Pacific/Kiritimati" />)
    expect(screen.getByRole("button", { name: /^Today/ })).toHaveAccessibleName(new RegExp(formatBSDate(inTimeZone(new Date(), "Pacific/Kiritimati"), "PPP")))
  })
})

it("refuses typed dates outside startMonth and endMonth", () => {
  const month = (index: number) => convertBSToAD({ year: 2083, month: index, day: 10 })!
  render(<NepaliDateInput aria-label="Date" startMonth={month(0)} endMonth={month(1)} />)
  const field = screen.getByRole("textbox")
  const isRefused = (text: string) => {
    fireEvent.change(field, { target: { value: text } })
    fireEvent.blur(field)
    return field.getAttribute("aria-invalid") === "true"
  }
  expect(["2082-12-30", "2083-01-01", "2083-02-31", "2083-03-01"].map(isRefused)).toEqual([true, false, false, true])
})
