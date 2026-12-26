import { act, fireEvent, render, screen, within } from "@testing-library/react"

import { convertBSToAD, formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { layoutWeek, placeEvents, type NepaliEvent } from "@/registry/nepali/lib/nepali-events"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"
import { NepaliTimeline } from "@/registry/nepali/ui/nepali-timeline"

const bs = (year: number, month: number, day: number) => convertBSToAD({ year, month: month - 1, day })!

describe("placeEvents", () => {
  it("orders by day, then the longest, then the time", () => {
    const placed = placeEvents([
      { id: "late", title: "", from: "2026-12-26T09:00:00Z" },
      { id: "early", title: "", from: "2026-12-26T03:00:00Z" },
      { id: "long", title: "", from: "2026-12-26", to: "2026-12-28" },
      { id: "before", title: "", from: "2026-12-25" },
      { id: "bad", title: "", from: "2026-02-30" },
    ])
    expect(placed.map(({ event }) => event.id)).toEqual(["before", "long", "early", "late"])
    expect(placed.map(({ hasTime }) => hasTime)).toEqual([false, false, true, true])
  })
  it("reads a moment by Nepal's clock", () => {
    // 18:30 in London is the next day in Kathmandu.
    expect(placeEvents([{ id: 1, title: "", from: "2026-12-25T18:30:00Z" }])[0].from.getDate()).toBe(26)
  })
  it("never ends before it starts", () => {
    const [{ start, end }] = placeEvents([{ id: 1, title: "", from: "2026-12-26", to: "2026-12-01" }])
    expect(end).toBe(start)
  })
})

describe("layoutWeek", () => {
  it("never overlaps, and covers every day of every event", () => {
    let seed = 7
    const random = (n: number) => (seed = (seed * 16807) % 2147483647) % n
    for (let round = 0; round < 200; round++) {
      const events = Array.from({ length: 1 + random(12) }, (_, id) => {
        const from = new Date(2026, 11, 1 + random(25))
        return { id, title: "", from, to: new Date(2026, 11, from.getDate() + random(12)) }
      })
      const placed = placeEvents(events)
      const first = placed[0].start - 3
      const seen = new Map<string, number>()
      const days: Record<number, number> = {}
      for (let week = 0; week < 7; week++)
        for (const bar of layoutWeek(placed, first + week * 7))
          for (let c = bar.column; c < bar.column + bar.span; c++) {
            const key = `${week}-${c}-${bar.lane}`
            expect(seen.has(key)).toBe(false)
            seen.set(key, 1)
            days[bar.placed.event.id] = (days[bar.placed.event.id] ?? 0) + 1
          }
      for (const { event, start, end } of placed) expect(days[event.id]).toBe(end - start + 1)
    }
  })
  it("knows where an event goes on", () => {
    const placed = placeEvents([{ id: 1, title: "", from: "2026-12-24", to: "2027-01-06" }])
    const bars = [0, 7, 14].map((days) => layoutWeek(placed, placed[0].start - 4 + days)[0])
    expect(bars.map(({ column, span, isStart, isEnd }) => [column, span, isStart, isEnd])).toEqual([[4, 3, true, false], [0, 7, false, false], [0, 4, false, true]])
  })
})

describe("NepaliEventCalendar", () => {
  const EVENTS: NepaliEvent[] = [
    { id: 1, title: "परीक्षा", from: bs(2083, 9, 5), to: bs(2083, 9, 9), description: "कक्षा १०" },
    { id: 2, title: "बिदा", from: bs(2083, 9, 15), holiday: true },
    { id: 3, title: "Meeting", from: "2026-12-26T04:45:00Z", href: "/meeting" },
    { id: 4, title: "Next month", from: bs(2083, 10, 1) },
  ]
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 26, 12) })
  })
  afterEach(() => jest.useRealTimers())
  const day = (name: RegExp) => screen.getByRole("button", { name })
  const items = () => screen.queryAllByRole("listitem").map((item) => item.textContent)

  it("opens on this month, with its events below", () => {
    render(<NepaliEventCalendar events={EVENTS} />)
    expect(screen.getByRole("grid", { name: "Poush 2083" })).toBeInTheDocument()
    expect(screen.getByText("Dec 2026/Jan 2027")).toBeInTheDocument()
    expect(items()).toEqual(["परीक्षाकक्षा १०Poush 5 – Poush 9", "MeetingPoush 11, 10:30 AM", "बिदाPoush 15"])
    expect(day(/Poush 11th/)).toHaveAttribute("aria-current", "date")
    expect(day(/Poush 7th, 2083, 1 event/)).toBeInTheDocument()
    expect(day(/Poush 15th/)).toHaveClass("text-saturday")
    expect(day(/Poush 14th/)).not.toHaveClass("text-saturday")
    expect(screen.getByRole("link", { name: "Meeting" })).toHaveAttribute("href", "/meeting")
  })
  it("lists one day when it is chosen, and the month again", () => {
    const select = jest.fn()
    render(<NepaliEventCalendar events={EVENTS} onSelectDate={select} />)
    fireEvent.click(day(/Poush 9th/))
    expect(items()).toHaveLength(1)
    expect(formatBSDate(select.mock.lastCall[0], "yyyy-MM-dd")).toBe("2083-09-09")
    fireEvent.click(day(/Poush 10th/))
    expect(screen.getByText("No events.")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Whole month" }))
    expect(select).toHaveBeenLastCalledWith(undefined)
    expect(items()).toHaveLength(3)
  })
  it("turns months, and comes back to today", () => {
    const change = jest.fn()
    render(<NepaliEventCalendar events={EVENTS} onMonthChange={change} />)
    fireEvent.click(day(/Next month/))
    expect(screen.getByRole("grid", { name: "Magh 2083" })).toBeInTheDocument()
    expect(formatBSDate(change.mock.lastCall[0], "yyyy-MM-dd")).toBe("2083-10-01")
    expect(items()).toEqual(["Next monthMagh 1"])
    fireEvent.click(screen.getByRole("button", { name: "Today" }))
    expect(screen.getByRole("grid", { name: "Poush 2083" })).toBeInTheDocument()
  })
  it("goes from day to day with the keyboard, over months", () => {
    render(<NepaliEventCalendar events={EVENTS} />)
    expect(screen.getAllByRole("button").filter((b) => b.dataset.day && b.tabIndex === 0)).toHaveLength(1)
    const press = (key: string) => act(() => void fireEvent.keyDown(document.activeElement!, { key }))
    day(/Poush 11th/).focus()
    press("ArrowDown")
    expect(day(/Poush 18th/)).toHaveFocus()
    press("Home")
    expect(document.activeElement).toHaveAccessibleName(/^Sunday/)
    press("PageDown")
    expect(document.activeElement).toHaveAccessibleName(/Magh/)
    press("PageUp")
    press("PageUp")
    expect(document.activeElement).toHaveAccessibleName(/Mangsir/)
  })
  it("starts and ends at the years it knows", () => {
    render(<NepaliEventCalendar events={[]} defaultMonth={bs(1975, 1, 1)} locale="ne" />)
    expect(day(/अघिल्लो महिना/)).toBeDisabled()
    const first = within(screen.getByRole("grid")).getAllByRole("button").find((b) => !(b as HTMLButtonElement).disabled)!
    fireEvent.keyDown(first, { key: "ArrowLeft" })
    expect(screen.getByRole("grid", { name: "वैशाख १९७५" })).toBeInTheDocument()
  })
  it("shows every month of the supported years with the right number of days", () => {
    for (const [year, month] of [[2081, 2], [2082, 8], [2083, 9], [2084, 1]]) {
      const { unmount } = render(<NepaliEventCalendar events={[]} defaultMonth={bs(year, month, 3)} />)
      const last = new Date(bs(month === 12 ? year + 1 : year, (month % 12) + 1, 1).getTime() - 43_200_000)
      const shown = within(screen.getByRole("grid")).getAllByRole("button").filter((b) => !(b as HTMLButtonElement).disabled)
      expect(shown).toHaveLength(Number(formatBSDate(last, "d")))
      expect(shown.at(-1)).toHaveAccessibleName(formatBSDate(last, "PPPP"))
      unmount()
    }
  })
})

describe("NepaliTimeline", () => {
  it("shows steps in BS with their status", () => {
    render(<NepaliTimeline locale="ne" items={[{ id: 1, title: "दर्ता", date: "2026-12-14" }, { id: 2, title: "जाँच", date: "2026-12-26", status: "current" }, { id: 3, title: "स्वीकृति", status: "upcoming" }]} />)
    const [done, current, upcoming] = screen.getAllByRole("listitem")
    expect(done).toHaveTextContent(/^दर्ता२०८३ मङ्सिर २८$/)
    expect(current).toHaveAttribute("aria-current", "step")
    expect(current).toHaveTextContent("अहिले")
    expect(upcoming).toHaveTextContent(/^स्वीकृतिआउँदै$/)
  })
  it("writes a heading for each new BS month", () => {
    render(<NepaliTimeline groupBy="month" items={[{ id: 1, title: "a", date: "2026-12-14" }, { id: 2, title: "b", date: "2026-12-15" }, { id: 3, title: "c", date: "2026-12-16" }]} />)
    expect(screen.getAllByText("Mangsir 2083")).toHaveLength(1)
    expect(screen.getAllByText("Poush 2083")).toHaveLength(1)
  })
})
