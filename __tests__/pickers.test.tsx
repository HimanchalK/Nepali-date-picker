import { cloneElement, useState } from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import type { DateRange } from "react-day-picker"

import { convertBSToAD, formatBSDate, getDaysInBSMonth } from "@/registry/nepali/lib/nepali-date"
import { getFiscalPeriod } from "@/registry/nepali/lib/nepali-fiscal-year"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliDatePicker, NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"

const bs = (year: number, month: number, day: number) => convertBSToAD({ year, month: month - 1, day })!
const show = (date?: Date) => formatBSDate(date, "yyyy-MM-dd")
const day = (name: string | RegExp) => screen.getByRole("button", { name })
const caption = () => screen.getByRole("grid").getAttribute("aria-label")
const next = () => screen.getByRole("button", { name: /next month/i })
const previous = () => screen.getByRole("button", { name: /previous month/i })

// Popovers are positioned asynchronously; let that finish before teardown.
afterEach(() => act(async () => {}))

describe("NepaliCalendar", () => {
  it("lays out a BS month on the right weekdays", () => {
    render(<NepaliCalendar mode="single" defaultMonth={bs(2081, 1, 1)} showOutsideDays={false} />)
    expect(caption()).toBe("Baishakh 2081")
    const weeks = within(screen.getByRole("grid")).getAllByRole("row").slice(-6)
    // Baishakh 2081 began on a Saturday and had 31 days.
    // Each cell holds the BS day, then the AD day (13 to 20 April 2024).
    const cells = weeks.map((week) => within(week).getAllByRole("button").map((b) => [...b.childNodes].map((n) => n.textContent).join("/")))
    expect(cells[0]).toEqual(["1/13"])
    expect(cells[1]).toEqual(["2/14", "3/15", "4/16", "5/17", "6/18", "7/19", "8/20"])
    expect(screen.getByText("Apr/May 2024")).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: /Baishakh/ })).toHaveLength(31)
  })

  it("navigates by BS month and across the year", () => {
    render(<NepaliCalendar mode="single" defaultMonth={bs(2081, 12, 5)} />)
    fireEvent.click(next())
    expect(caption()).toBe("Baishakh 2082")
    fireEvent.click(previous())
    expect(caption()).toBe("Chaitra 2081")
  })

  it("stops at both ends of the supported range", () => {
    const { unmount } = render(<NepaliCalendar mode="single" defaultMonth={bs(1975, 1, 1)} />)
    expect(previous()).toHaveAttribute("aria-disabled", "true")
    unmount()
    render(<NepaliCalendar mode="single" defaultMonth={bs(2100, 12, 1)} numberOfMonths={2} showWeekNumber fixedWeeks />)
    expect(next()).toHaveAttribute("aria-disabled", "true")
    expect(screen.getAllByRole("grid").map((g) => g.getAttribute("aria-label"))).toEqual(["Falgun 2100", "Chaitra 2100"])
  })

  it.each(["label", "dropdown"] as const)("survives a today outside the range (%s)", (captionLayout) => {
    render(<NepaliCalendar mode="single" captionLayout={captionLayout} today={new Date(2060, 0, 1)} />)
    expect(caption()).toBe("Chaitra 2100")
  })

  it("offers BS months and years in dropdowns", () => {
    render(
      <NepaliCalendar mode="single" captionLayout="dropdown" defaultMonth={bs(2081, 2, 1)} startMonth={bs(2080, 1, 1)} endMonth={bs(2083, 12, 1)} />
    )
    const [month, year] = screen.getAllByRole("combobox")
    expect(within(year).getAllByRole("option").map((o) => o.textContent)).toEqual(["2080", "2081", "2082", "2083"])
    expect(within(month).getAllByRole("option").map((o) => o.textContent).slice(0, 3)).toEqual(["Baishakh", "Jestha", "Asar"])
    fireEvent.change(year, { target: { value: "2083" } })
    fireEvent.change(month, { target: { value: "5" } })
    expect(caption()).toBe("Aswin 2083")
  })

  it("moves focus by day, week and month from the keyboard", () => {
    render(<NepaliCalendar mode="single" autoFocus defaultMonth={bs(2081, 1, 31)} selected={bs(2081, 1, 31)} />)
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key })
    const focused = () => document.activeElement!.getAttribute("aria-label")
    press("ArrowRight")
    expect(focused()).toContain("Jestha 1st, 2081")
    press("ArrowUp")
    expect(focused()).toContain("Baishakh 25th, 2081")
    press("PageDown")
    expect(focused()).toContain("Jestha 25th, 2081")
  })

  it("renders in Nepali", () => {
    render(<NepaliCalendar mode="single" locale="ne" defaultMonth={bs(2081, 1, 1)} />)
    expect(caption()).toBe("वैशाख २०८१")
    expect(day("२०८१ वैशाख १५, शनिबार")).toHaveTextContent("१५")
    expect(screen.getByRole("button", { name: "अर्को महिना" })).toBeInTheDocument()
  })
})

describe("NepaliDatePicker", () => {
  it("picks a date, shows it and closes", () => {
    const onValueChange = jest.fn()
    render(<NepaliDatePicker defaultMonth={bs(2081, 1, 1)} onValueChange={onValueChange} />)
    fireEvent.click(screen.getByText("Pick a date"))
    fireEvent.click(day(/Baishakh 15th, 2081/))
    expect(show(onValueChange.mock.calls[0][0])).toBe("2081-01-15")
    expect(screen.queryByRole("grid")).toBeNull()
    expect(day("Baishakh 15th, 2081")).toBeInTheDocument()
  })

  it("follows a controlled value, including a reset to undefined", () => {
    function Form() {
      const [date, setDate] = useState<Date>()
      return (
        <>
          <NepaliDatePicker value={date} onValueChange={setDate} defaultMonth={bs(2081, 1, 1)} />
          <button onClick={() => setDate(undefined)}>Reset</button>
        </>
      )
    }
    render(<Form />)
    fireEvent.click(screen.getByText("Pick a date"))
    fireEvent.click(day(/Baishakh 2nd, 2081/))
    expect(screen.queryByText("Pick a date")).toBeNull()
    fireEvent.click(day("Reset"))
    expect(screen.getByText("Pick a date")).toBeInTheDocument()
  })

  it("does not select disabled days", () => {
    const onValueChange = jest.fn()
    render(<NepaliDatePicker defaultMonth={bs(2081, 1, 1)} disabled={{ before: bs(2081, 1, 10) }} onValueChange={onValueChange} />)
    fireEvent.click(screen.getByText("Pick a date"))
    expect(day(/Baishakh 9th, 2081/)).toBeDisabled()
    expect(day(/Baishakh 10th, 2081/)).toBeEnabled()
  })

  it("disables the trigger", () => {
    render(<NepaliDatePicker disabled />)
    expect(screen.getByRole("button")).toBeDisabled()
  })
})

describe("in a form", () => {
  const sent = (container: HTMLElement) => Object.fromEntries(new FormData(container.querySelector("form")!))

  it("sends AD dates, whatever the locale", () => {
    const { container } = render(
      <form>
        <NepaliDatePicker name="a" locale="ne" defaultValue={bs(2081, 1, 15)} />
        <NepaliDateInput name="b" locale="ne" defaultValue={bs(2081, 1, 15)} />
        <NepaliDateRangePicker name="c" defaultValue={{ from: bs(2081, 1, 15), to: bs(2081, 1, 16) }} />
        <NepaliFiscalYearPicker name="d" defaultValue={getFiscalPeriod("year", 2083)!} />
        <NepaliDatePicker name="e" disabled defaultValue={bs(2081, 1, 15)} />
      </form>
    )
    expect(sent(container)).toEqual({
      a: "2024-04-27", b: "2024-04-27",
      "c-from": "2024-04-27", "c-to": "2024-04-28",
      "d-from": "2026-07-17", "d-to": "2027-07-16",
    })
  })

  it("needs a date when required, and points at the button", () => {
    const { container } = render(
      <form><NepaliDatePicker name="date" required defaultMonth={bs(2081, 1, 1)} /></form>
    )
    const form = container.querySelector("form")!
    expect(form.checkValidity()).toBe(false)
    act(() => container.querySelector("input")!.focus())
    expect(screen.getByRole("button")).toHaveFocus()
    fireEvent.click(screen.getByText("Pick a date"))
    fireEvent.click(day(/Baishakh 15th, 2081/))
    expect(form.checkValidity()).toBe(true)
    fireEvent.click(day("Baishakh 15th, 2081"))
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull()
  })

  it("does not send the previous date when Enter follows invalid text", () => {
    const { container } = render(<form><NepaliDateInput name="date" defaultValue={bs(2081, 1, 15)} /></form>)
    const input = screen.getByRole("textbox")
    fireEvent.change(input, { target: { value: "2081-13" } })
    fireEvent.keyDown(input, { key: "Enter" })
    expect(container.querySelector("form")!.checkValidity()).toBe(false)
    expect(sent(container)).toEqual({ date: "" })
  })
})

describe("clearing", () => {
  it.each([
    ["picker", <NepaliDatePicker key="p" defaultValue={bs(2081, 1, 15)} />],
    ["input", <NepaliDateInput key="i" defaultValue={bs(2081, 1, 15)} />],
  ])("%s keeps a date clicked twice, and has a Clear button", (_, picker) => {
    const onValueChange = jest.fn()
    render(cloneElement(picker, { onValueChange }))
    fireEvent.click(screen.getByRole("button"))
    fireEvent.click(day(/Baishakh 15th, 2081, selected/))
    expect(screen.queryByRole("grid")).toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button"))
    fireEvent.click(day("Clear"))
    expect(onValueChange.mock.calls).toEqual([[undefined]])
    expect(screen.queryByRole("grid")).toBeNull()
  })
})

describe("NepaliFiscalYearPicker", () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 11, 24), doNotFake: ["queueMicrotask", "setTimeout"] }))
  afterEach(() => jest.useRealTimers())

  it("picks a year, quarter or month", () => {
    const onValueChange = jest.fn()
    render(<NepaliFiscalYearPicker onValueChange={onValueChange} />)
    const pick = (from: string, name: string) => {
      fireEvent.click(day(from))
      fireEvent.click(day(name))
      const { from: start, to } = onValueChange.mock.lastCall[0]
      return [show(start), show(to)]
    }
    expect(pick("Pick a fiscal year", "Whole year, FY 2083/84")).toEqual(["2083-04-01", `2084-03-${getDaysInBSMonth(2084, 2)}`])
    expect(pick("FY 2083/84", "Q4 2083/84")).toEqual(["2084-01-01", `2084-03-${getDaysInBSMonth(2084, 2)}`])
    expect(pick("Q4 2083/84", "Shrawan 2083")).toEqual(["2083-04-01", "2083-04-31"])
    fireEvent.click(day("Shrawan 2083"))
    expect(day("Poush 2083")).toHaveAttribute("aria-current", "date")
    fireEvent.click(day("Previous"))
    fireEvent.click(day("Asar 2083"))
    expect(show(onValueChange.mock.lastCall[0].from)).toBe("2083-03-01")
  })

  it("offers only years, and disables periods", () => {
    render(<NepaliFiscalYearPicker smallest="year" locale="ne" disabled={({ from }) => from > new Date()} />)
    fireEvent.click(day("आर्थिक वर्ष छान्नुहोस्"))
    expect(screen.queryByRole("button", { name: /त्रैमास/ })).toBeNull()
    expect(day("आ.व. २०८४/८५")).toBeDisabled()
    fireEvent.click(day("आ.व. २०८३/८४"))
    expect(day("आ.व. २०८३/८४")).toBeInTheDocument()
  })
})

describe("NepaliDateRangePicker", () => {
  it("selects a range across two months", () => {
    const onValueChange = jest.fn<void, [DateRange | undefined]>()
    render(<NepaliDateRangePicker defaultMonth={bs(2081, 1, 1)} showOutsideDays={false} onValueChange={onValueChange} />)
    fireEvent.click(screen.getByText("Pick a date"))
    expect(screen.getAllByRole("grid")).toHaveLength(2)
    fireEvent.click(day(/Baishakh 30th, 2081/))
    fireEvent.click(day(/Jestha 3rd, 2081/))
    const range = onValueChange.mock.calls[1][0]
    expect([show(range?.from), show(range?.to)]).toEqual(["2081-01-30", "2081-02-03"])
    expect(screen.getByText("Bai 30, 2081 - Jes 03, 2081")).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: /, selected$/ })).toHaveLength(5)
  })
})

describe("days outside the month", () => {
  const outside = () => document.querySelector<HTMLElement>('[data-outside][data-day="2081-02-01"]')!

  it("are only shown in a range", () => {
    const onSelect = jest.fn()
    render(<NepaliCalendar mode="range" numberOfMonths={2} defaultMonth={bs(2081, 1, 1)} selected={{ from: bs(2081, 1, 30), to: bs(2081, 2, 3) }} onSelect={onSelect} />)
    expect(outside()).toHaveTextContent("1")
    expect(within(outside()).queryByRole("button")).toBeNull()
    expect(outside()).not.toHaveAttribute("aria-selected")
    fireEvent.click(outside().firstElementChild!)
    expect(onSelect).not.toHaveBeenCalled()
    fireEvent.click(day(/Jestha 1st, 2081/))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it("can be picked as a single date", () => {
    render(<NepaliCalendar mode="single" defaultMonth={bs(2081, 1, 1)} />)
    expect(within(outside()).getByRole("button")).toBeEnabled()
  })
})

describe("NepaliDateInput", () => {
  it("keeps the calendar open when its month list is clicked", () => {
    render(<NepaliDateInput captionLayout="dropdown" />)
    fireEvent.click(screen.getByRole("button", { name: "Select date" }))
    fireEvent.click(screen.getAllByRole("combobox")[0])
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(document.querySelector("[data-slot=input-group-control]")).not.toHaveFocus()
  })

  it.each([
    ["2082", "2082-"],
    ["20820", "2082-0"],
    ["2082-1", "2082-1"],
    ["2082-1-", "2082-01-"],
    ["2082-5", "2082-05-"],
    ["2082--", "2082-"],
    ["20820115", "2082-01-15"],
    ["2082/1/5", "2082-01-05"],
    ["2082-01-3", "2082-01-3"],
    ["2082-01-159", "2082-01-15"],
    ["२०८२", "2082-"],
    ["15-01-2082", "15-01-2082"],
  ])("turns %s into %s", (typed, shown) => {
    render(<NepaliDateInput />)
    const input = screen.getByRole<HTMLInputElement>("textbox")
    fireEvent.change(input, { target: { value: typed } })
    expect(input.value).toBe(shown)
  })

  it("lets a dash be deleted, and refuses letters", () => {
    render(<NepaliDateInput locale="ne" />)
    const input = screen.getByRole<HTMLInputElement>("textbox")
    fireEvent.input(input, { target: { value: "2082" }, inputType: "insertText" })
    expect(input.value).toBe("२०८२-")
    fireEvent.input(input, { target: { value: "२०८२-a" }, inputType: "insertText" })
    expect(input.value).toBe("२०८२-")
    fireEvent.input(input, { target: { value: "२०८२" }, inputType: "deleteContentBackward" })
    expect(input.value).toBe("२०८२")
  })

  const type = (text: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value: text } })

  it("accepts typed dates in either script and tidies them up", () => {
    const onValueChange = jest.fn()
    render(<NepaliDateInput onValueChange={onValueChange} />)
    type("2081/1/5")
    expect(show(onValueChange.mock.lastCall[0])).toBe("2081-01-05")
    expect(screen.getByRole("textbox")).toHaveValue("2081-01-05")
    type("२०८१-०१-०६")
    expect(show(onValueChange.mock.lastCall[0])).toBe("2081-01-06")
    type("")
    expect(onValueChange.mock.lastCall[0]).toBeUndefined()
  })

  it("marks unfinished, impossible and disabled dates invalid on blur", () => {
    const onValueChange = jest.fn()
    render(<NepaliDateInput defaultValue={bs(2081, 1, 10)} disabled={{ before: bs(2081, 1, 1) }} onValueChange={onValueChange} />)
    for (const text of ["2081-0", "2081-01-32", "2080-12-30"]) type(text)
    expect(onValueChange).not.toHaveBeenCalled()
    const input = screen.getByRole("textbox")
    expect(input).toBeValid()
    fireEvent.blur(input)
    expect(input).toHaveValue("2080-12-30")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toBeInvalid()
    expect(onValueChange.mock.calls).toEqual([[undefined]])

    type("2081-01-12")
    fireEvent.blur(input)
    expect(input).toHaveValue("2081-01-12")
    expect(input).toBeValid()
  })

  it("drops invalid text when a date is picked or set from outside", () => {
    const { rerender } = render(<NepaliDateInput value={undefined} />)
    const input = screen.getByRole("textbox")
    type("2081-13-45")
    fireEvent.blur(input)
    expect(input).toBeInvalid()
    rerender(<NepaliDateInput value={bs(2081, 1, 10)} />)
    expect(input).toHaveValue("2081-01-10")
    expect(input).toBeValid()
  })

  it("replaces invalid text with the date picked in the calendar", () => {
    render(<NepaliDateInput defaultMonth={bs(2081, 1, 1)} />)
    const input = screen.getByRole("textbox")
    type("2081-13-45")
    fireEvent.blur(input)
    fireEvent.keyDown(input, { key: "ArrowDown" })
    fireEvent.click(day(/Baishakh 20th, 2081/))
    expect(input).toHaveValue("2081-01-20")
    expect(input).toBeValid()
  })

  it("opens with ArrowDown and fills the field from the calendar", () => {
    render(<NepaliDateInput defaultValue={bs(2081, 1, 10)} />)
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" })
    fireEvent.click(day(/Baishakh 20th, 2081/))
    expect(screen.getByRole("textbox")).toHaveValue("2081-01-20")
  })
})

describe("popovers", () => {
  it("have a spoken name", () => {
    render(<><NepaliDatePicker /><NepaliDateRangePicker placeholder="Trip" /><NepaliDateInput /><NepaliFiscalYearPicker locale="ne" /></>)
    for (const [button, name] of [["Pick a date", "Pick a date"], ["Trip", "Trip"], ["Select date", "Select date"], ["आर्थिक वर्ष छान्नुहोस्", "आर्थिक वर्ष छान्नुहोस्"]]) {
      fireEvent.click(day(button))
      expect(screen.getByRole("dialog", { name })).toBeInTheDocument()
      fireEvent.keyDown(document.activeElement!, { key: "Escape" })
    }
  })

  it("write a range of one day once", () => {
    render(<NepaliDateRangePicker defaultValue={{ from: bs(2081, 1, 5), to: bs(2081, 1, 5) }} dateFormat="yyyy-MM-dd" />)
    expect(screen.getByRole("button")).toHaveTextContent(/^\D*52081-01-05$/)
  })
})

describe("dropdowns", () => {
  const showPicker = jest.fn()
  const month = () => screen.getAllByRole("combobox")[0]
  // jsdom has no PointerEvent, so set its field by hand.
  const press = (select: HTMLElement, pointerType: string) => {
    const down = new MouseEvent("pointerdown", { bubbles: true, button: 0 })
    fireEvent(select, Object.assign(down, { pointerType }))
    return fireEvent.mouseDown(select)
  }
  beforeEach(() => {
    showPicker.mockClear()
    HTMLSelectElement.prototype.showPicker = showPicker
    render(<NepaliCalendar mode="single" captionLayout="dropdown" />)
  })
  afterEach(() => {
    delete (HTMLSelectElement.prototype as Partial<HTMLSelectElement>).showPicker
  })

  it("open when the mouse button comes up, not when it goes down", () => {
    expect(press(month(), "mouse")).toBe(false) // the browser's own list is held back
    expect(showPicker).not.toHaveBeenCalled()
    expect(month()).toHaveFocus()
    fireEvent.click(month())
    expect(showPicker).toHaveBeenCalledTimes(1)
  })

  it("leave touch and labels to the browser", () => {
    expect(press(month(), "touch")).toBe(true)
    fireEvent.click(month())
    expect(showPicker).not.toHaveBeenCalled()
  })
})
