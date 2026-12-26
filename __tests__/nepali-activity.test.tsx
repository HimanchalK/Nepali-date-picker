import { act, fireEvent, render, screen, within } from "@testing-library/react"

import { convertBSToAD, formatBSDate, getDaysInBSMonth } from "@/registry/nepali/lib/nepali-date"
import { getActivityMonths, getShade, NepaliActivityGraph, type ActivityDay } from "@/registry/nepali/ui/nepali-activity-graph"

const bs = (year: number, month: number, day: number) => convertBSToAD({ year, month: month - 1, day })!

describe("the maths", () => {
  it("gives whole BS months over the new year", () => {
    const months = getActivityMonths(bs(2084, 2, 9), 4)
    expect(months.map(({ first }) => formatBSDate(first, "yyyy-MM-dd"))).toEqual(["2083-11-01", "2083-12-01", "2084-01-01", "2084-02-01"])
    expect(months.map(({ length }) => length)).toEqual([10, 11, 0, 1].map((m, i) => getDaysInBSMonth(i < 2 ? 2083 : 2084, m)))
  })
  it("leaves out months before the first year", () => expect(getActivityMonths(bs(1975, 2, 1), 12)).toHaveLength(2))
  it("shades by equal steps", () => {
    expect([0, -1, 0.1, 25, 26, 50, 75, 76, 100, 500].map((n) => getShade(n, 100))).toEqual([0, 0, 1, 1, 2, 2, 3, 4, 4, 4])
  })
})

describe("NepaliActivityGraph", () => {
  const DAYS: ActivityDay[] = [
    { date: bs(2083, 9, 3), count: 4 },
    { date: bs(2083, 9, 3), count: 4 },
    { date: "2026-12-26", count: 2 },
    { date: bs(2083, 8, 2), count: 1, color: "red", label: "Absent" },
    { date: "rubbish", count: 100 },
    { date: bs(2080, 1, 1), count: 1000 },
  ]
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 11, 26, 12) }))
  afterEach(() => jest.useRealTimers())
  const day = (name: string) => screen.getByRole("button", { name })

  it("has a square for every day, on its weekday", () => {
    render(<NepaliActivityGraph aria-label="Work" days={DAYS} months={3} />)
    const poush = within(screen.getByRole("group", { name: "Poush 2083" })).getAllByRole("button")
    expect(poush).toHaveLength(getDaysInBSMonth(2083, 8)!)
    expect(poush[0].style.gridRowStart).toBe(String(bs(2083, 9, 1).getDay() + 1))
    expect(screen.queryByRole("group", { name: "Aswin 2083" })).toBeNull()
  })
  it("adds up a day, and shades by the highest in sight", () => {
    render(<NepaliActivityGraph aria-label="Work" days={DAYS} months={3} />)
    expect(day("Poush 3rd, 2083: 8").dataset.shade).toBe("4")
    expect(day("Poush 11th, 2083: 2").dataset.shade).toBe("1")
    expect(day("Poush 11th, 2083: 2")).toHaveAttribute("aria-current", "date")
    expect(day("Poush 4th, 2083: 0").dataset.shade).toBe("0")
  })
  it("takes its own colours and words", () => {
    render(<NepaliActivityGraph aria-label="Work" days={DAYS} months={3} formatCount={(n) => `${n} km`} legend={[{ color: "red", label: "Absent days" }]} />)
    expect(day("Mangsir 2nd, 2083: Absent").style.backgroundColor).toBe("red")
    expect(day("Poush 3rd, 2083: 8 km")).toBeInTheDocument()
    expect(screen.getByText("Absent days")).toBeInTheDocument()
    expect(screen.queryByText("Less")).toBeNull()
  })
  it("says a day when it is pointed at, chosen or reached by key", () => {
    const select = jest.fn()
    render(<NepaliActivityGraph aria-label="Work" days={DAYS} months={2} onSelectDate={select} locale="ne" />)
    expect(screen.getAllByRole("button").filter((b) => b.tabIndex === 0)).toHaveLength(1)
    fireEvent.click(day("२०८३ पौष ३: ८"))
    expect(formatBSDate(select.mock.lastCall[0], "yyyy-MM-dd")).toBe("2083-09-03")
    act(() => day("२०८३ पौष ३: ८").focus())
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" })
    expect(day("२०८३ पौष १०: ०")).toHaveFocus()
    fireEvent.keyDown(document.activeElement!, { key: "End" })
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" })
    expect(document.activeElement).toHaveAccessibleName(`${formatBSDate(new Date(bs(2083, 10, 1).getTime() - 43_200_000), "PPP", "ne")}: ०`)
  })
})
