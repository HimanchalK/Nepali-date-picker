import { act, fireEvent, render, screen, within } from "@testing-library/react"
import * as React from "react"

import { convertBSToAD, formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliWheelPicker, type NepaliWheelPickerProps } from "@/registry/nepali/ui/nepali-wheel-picker"

const bs = (year: number, month: number, day: number) => convertBSToAD({ year, month: month - 1, day })!
const wheel = (name: string) => screen.getByRole("listbox", { name })
const chosen = (name: string) => within(wheel(name)).queryByRole("option", { selected: true })?.textContent
const key = (name: string, ...keys: string[]) => keys.forEach((key) => fireEvent.keyDown(wheel(name), { key }))

beforeAll(() => {
  // jsdom has no layout: five rows of 40.
  Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: () => 200 })
  HTMLElement.prototype.scrollTo = function (this: HTMLElement, to: ScrollToOptions) { this.scrollTop = to.top! } as typeof HTMLElement.prototype.scrollTo
})

function setup(props: NepaliWheelPickerProps = {}) {
  const change = jest.fn()
  const view = render(<NepaliWheelPicker onValueChange={change} {...props} />)
  return { ...view, last: () => formatBSDate(change.mock.lastCall?.[0], "yyyy-MM-dd"), change }
}
/** What a finger does. */
function scroll(name: string, row: number) {
  fireEvent.touchStart(wheel(name))
  wheel(name).scrollTop = row * 40
  fireEvent.scroll(wheel(name))
  fireEvent(wheel(name), new Event("scrollend"))
}

describe("NepaliWheelPicker", () => {
  it("has no date until a wheel is turned", () => {
    const { last, change } = setup({ startAt: bs(2055, 4, 12) })
    expect(change).not.toHaveBeenCalled()
    expect(screen.queryByRole("option", { selected: true })).toBeNull()
    scroll("Month", 4)
    expect(last()).toBe("2055-05-12")
    expect(chosen("Month")).toBe("Bhadra")
  })
  it("takes the date it stands on with Enter or a tap", () => {
    const { last } = setup({ startAt: bs(2055, 4, 12) })
    key("Day", "Enter")
    expect(last()).toBe("2055-04-12")
    fireEvent.click(within(wheel("Day")).getByText("14"))
    expect(last()).toBe("2055-04-14")
  })
  it("keeps the day within the month", () => {
    const { last } = setup({ defaultValue: bs(2081, 2, 32) })
    key("Month", ..."1234567".split("").map(() => "ArrowDown"))
    expect(last()).toBe("2081-09-29")
    expect(within(wheel("Day")).getAllByRole("option")).toHaveLength(29)
  })
  it("turns back to the first and last date", () => {
    const { last } = setup({ defaultValue: bs(2083, 5, 1), min: bs(2080, 3, 10), max: bs(2083, 9, 10) })
    expect(within(wheel("Year")).getAllByRole("option").map((o) => o.textContent)).toEqual(["2080", "2081", "2082", "2083"])
    key("Month", "End")
    expect(last()).toBe("2083-09-10")
    key("Year", "Home")
    expect(last()).toBe("2080-09-10")
    key("Month", "Home")
    expect(last()).toBe("2080-03-10")
  })
  it("goes to what is typed, in either script", () => {
    const { last } = setup({ defaultValue: bs(2060, 1, 1) })
    key("Year", "2", "0", "5", "५")
    expect(last()).toBe("2055-01-01")
    key("Month", "m")
    expect(last()).toBe("2055-08-01")
    key("Day", "1", "2")
    expect(last()).toBe("2055-08-12")
  })
  it("ignores its own scrolling, even when cut short", () => {
    const { change } = setup({ defaultValue: bs(2060, 1, 1) })
    key("Day", "End")
    expect(change).toHaveBeenCalledTimes(1)
    wheel("Day").scrollTop = 7 * 40
    fireEvent(wheel("Day"), new Event("scrollend"))
    expect(change).toHaveBeenCalledTimes(1)
  })
  it("moves between the wheels with the arrows", () => {
    setup()
    wheel("Year").focus()
    key("Year", "ArrowLeft")
    expect(wheel("Year")).toHaveFocus()
    key("Year", "ArrowRight")
    expect(wheel("Month")).toHaveFocus()
  })
  it("follows its value, and null is no date", () => {
    const { rerender } = render(<NepaliWheelPicker value={bs(2055, 4, 12)} locale="ne" />)
    expect(chosen("साल")).toBe("२०५५")
    expect(screen.getByText("२०५५ श्रावण १२")).toBeInTheDocument()
    rerender(<NepaliWheelPicker value={null} locale="ne" />)
    expect(chosen("साल")).toBeUndefined()
  })
  it("works in a form: AD date, required, reset and clear", () => {
    jest.useFakeTimers()
    const { container } = render(<form><NepaliWheelPicker name="dob" defaultValue={bs(2055, 4, 12)} /></form>)
    const form = container.querySelector("form")!
    const sent = () => new FormData(form).get("dob")
    expect(sent()).toBe("1998-07-28")
    key("Day", "ArrowDown")
    expect(sent()).toBe("1998-07-29")
    fireEvent.click(screen.getByRole("button", { name: "Clear" }))
    expect(sent()).toBe("")
    expect(wheel("Year")).toHaveFocus()
    form.reset()
    act(() => void jest.runAllTimers())
    expect(sent()).toBe("1998-07-28")
    jest.useRealTimers()
  })
  it("can be required or disabled", () => {
    const { container, rerender } = render(<form><NepaliWheelPicker name="dob" required /></form>)
    expect(container.querySelector("form")!.checkValidity()).toBe(false)
    rerender(<form><NepaliWheelPicker name="dob" disabled value={bs(2055, 4, 12)} /></form>)
    key("Day", "ArrowDown")
    expect(chosen("Day")).toBe("12")
    expect(new FormData(container.querySelector("form")!).get("dob")).toBeNull()
  })
})
