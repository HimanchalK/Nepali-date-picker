import { act, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"

import { formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliDateFilter } from "@/registry/nepali/ui/nepali-date-filter"

const day = (date?: Date) => formatBSDate(date, "yyyy-MM-dd")
const button = (name: string | RegExp) => screen.getByRole("button", { name })
const pressed = () => screen.getAllByRole("button", { pressed: true }).map((b) => b.textContent)

describe("NepaliDateFilter", () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 11, 26, 12) }))
  afterEach(() => jest.useRealTimers())

  it("chooses a preset, and says which", () => {
    const change = jest.fn()
    render(<NepaliDateFilter onValueChange={change} />)
    expect(pressed()).toEqual(["All"])
    fireEvent.click(button("This month"))
    expect([day(change.mock.lastCall[0].from), day(change.mock.lastCall[0].to), change.mock.lastCall[1]]).toEqual(["2083-09-01", "2083-09-30", "this-month"])
    expect(pressed()).toEqual(["This month"])
    expect(button("Own dates")).toHaveTextContent("Pou 01, 2083 - Pou 30, 2083")
    fireEvent.click(button("This month"))
    expect(change).toHaveBeenCalledTimes(1)
    fireEvent.click(button("This fiscal year"))
    expect([day(change.mock.lastCall[0].from), day(change.mock.lastCall[0].to)]).toEqual(["2083-04-01", "2084-03-32"])
    fireEvent.click(button("All"))
    expect(change).toHaveBeenLastCalledWith(undefined, undefined)
  })
  it("sends two dates in a form, and resets", () => {
    const { container } = render(<form><NepaliDateFilter name="on" locale="ne" /></form>)
    const form = container.querySelector("form")!
    const sent = () => ["on-from", "on-to"].map((name) => new FormData(form).get(name))
    fireEvent.click(button("आज"))
    expect(sent()).toEqual(["2026-12-26", "2026-12-26"])
    form.reset()
    act(() => void jest.runOnlyPendingTimers())
    expect(sent()).toEqual(["", ""])
    expect(pressed()).toEqual(["सबै"])
  })
  it("leaves out days that can't be chosen", () => {
    const change = jest.fn()
    render(<NepaliDateFilter required disabled={{ after: new Date(2026, 11, 26) }} onValueChange={change} />)
    expect(screen.queryByRole("button", { name: "All" })).toBeNull()
    fireEvent.click(button("This month"))
    expect(day(change.mock.lastCall[0].to)).toBe("2083-09-11")
    expect(pressed()).toEqual(["This month"])
  })
  it("is off as a whole when disabled", () => {
    render(<NepaliDateFilter disabled />)
    for (const b of screen.getAllByRole("button")) expect(b).toBeDisabled()
  })
  it("follows its value", () => {
    const today = new Date(2026, 11, 26)
    const { rerender } = render(<NepaliDateFilter value={{ from: today, to: today }} presets={["today", "yesterday"]} />)
    expect(pressed()).toEqual(["Today"])
    rerender(<NepaliDateFilter value={null} presets={["today", "yesterday"]} />)
    expect(pressed()).toEqual(["All"])
  })
})
