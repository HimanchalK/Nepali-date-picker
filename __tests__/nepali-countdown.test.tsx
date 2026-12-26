import { act, render, screen } from "@testing-library/react"

import { NepaliCountdown } from "@/registry/nepali/ui/nepali-countdown"

const HOUR = 3_600_000
const NOW = new Date(2026, 11, 26, 22, 0)
const timer = () => screen.getByRole("timer")
const later = (ms: number) => new Date(NOW.getTime() + ms)

describe("NepaliCountdown", () => {
  beforeEach(() => jest.useFakeTimers({ now: NOW }))
  afterEach(() => jest.useRealTimers())

  it("counts days from midnight to midnight", () => {
    const { rerender } = render(<NepaliCountdown until="2027-01-07" label="SEE सुरु हुन" locale="ne" />)
    expect(timer()).toHaveTextContent("SEE सुरु हुन १२ दिन बाँकी")
    rerender(<NepaliCountdown until="2026-12-27" />)
    expect(timer()).toHaveTextContent("1 day left")
    rerender(<NepaliCountdown until="2026-12-26" />)
    expect(timer()).toHaveTextContent("Today")
    rerender(<NepaliCountdown until="2026-12-25" />)
    expect(timer()).toHaveTextContent("Time is up")
  })
  it("counts a moment in its largest unit", () => {
    const { rerender } = render(<NepaliCountdown until={later(49 * HOUR)} />)
    expect(timer()).toHaveTextContent("2 days left")
    rerender(<NepaliCountdown until={later(5 * HOUR)} />)
    expect(timer()).toHaveTextContent("5 hours left")
    rerender(<NepaliCountdown until={later(20_000)} />)
    expect(timer()).toHaveTextContent("1 minute left")
    rerender(<NepaliCountdown until={later(0)} done="It has begun" />)
    expect(timer()).toHaveTextContent("It has begun")
  })
  it("counts seconds in boxes until it is over", () => {
    render(<NepaliCountdown variant="boxes" until={later(26 * HOUR + 65_000)} />)
    expect(timer()).toHaveTextContent("01day02hours01minute05seconds")
    act(() => void jest.advanceTimersByTime(6000))
    expect(timer()).toHaveTextContent("01day02hours00minutes59seconds")
    act(() => void jest.advanceTimersByTime(27 * HOUR))
    expect(timer()).toHaveTextContent("Time is up")
  })
  it("draws nothing for a bad date", () => {
    render(<NepaliCountdown until="soon" />)
    expect(screen.queryByRole("timer")).toBeNull()
  })
})
