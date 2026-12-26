import { toDayNumber } from "@/registry/nepali/lib/nepali-date"
import {
  readDate,
  type DateValue,
} from "@/registry/nepali/lib/nepali-relative-time"

export interface NepaliEvent {
  id: string | number
  title: string
  /** A day, such as "2026-12-26", or a moment with a time. */
  from: DateValue
  /** The last day, which is included. */
  to?: DateValue
  description?: string
  /** Any CSS colour. */
  color?: string
  /** Writes its days in red, like Saturdays. */
  holiday?: boolean
  /** Where its title leads. */
  href?: string
}

export interface PlacedEvent<Event extends NepaliEvent = NepaliEvent> {
  event: Event
  from: Date
  to: Date
  /** Day numbers of both ends. */
  start: number
  end: number
  /** False for a whole day. */
  hasTime: boolean
}

/** Reads the dates of events and puts them in order. Leaves out bad dates. */
export function placeEvents<Event extends NepaliEvent>(
  events: readonly Event[],
  timeZone?: string
): PlacedEvent<Event>[] {
  return events
    .flatMap((event) => {
      const from = readDate(event.from, timeZone)
      const to = readDate(event.to ?? event.from, timeZone)
      if (!from || !to) return []
      const { local } = from
      const start = toDayNumber(local)
      return {
        event,
        from: local,
        to: to.local,
        start,
        end: Math.max(start, toDayNumber(to.local)),
        hasTime:
          !from.isDay && local.getHours() * 60 + local.getMinutes() > 0,
      }
    })
    .sort(
      // Long ones first, so that they are drawn above the short ones.
      (a, b) =>
        a.start - b.start || b.end - a.end || a.from.getTime() - b.from.getTime()
    )
}

export interface EventBar<Event extends NepaliEvent = NepaliEvent> {
  placed: PlacedEvent<Event>
  /** 0 (Sunday) to 6. */
  column: number
  span: number
  /** Row within the week, from 0. */
  lane: number
  /** Whether it goes on from the week before, or into the next. */
  isStart: boolean
  isEnd: boolean
}

/** Places events in the week from day `first`, so that none overlap. */
export function layoutWeek<Event extends NepaliEvent>(
  events: readonly PlacedEvent<Event>[],
  first: number
): EventBar<Event>[] {
  const last = first + 6
  /** The last day taken in each lane. */
  const lanes: number[] = []
  return events
    .filter(({ start, end }) => start <= last && end >= first)
    .map((placed) => {
      const start = Math.max(placed.start, first)
      const end = Math.min(placed.end, last)
      const free = lanes.findIndex((taken) => taken < start)
      const lane = free < 0 ? lanes.length : free
      lanes[lane] = end
      return {
        placed,
        column: start - first,
        span: end - start + 1,
        lane,
        isStart: start === placed.start,
        isEnd: end === placed.end,
      }
    })
}
