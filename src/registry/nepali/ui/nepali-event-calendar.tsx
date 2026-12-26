"use client"

import * as React from "react"
import { cn } from "cn"
import { addDays, format } from "date-fns"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  getDaysInBSMonth,
  toDayNumber,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  layoutWeek,
  placeEvents,
  type NepaliEvent,
  type PlacedEvent,
} from "@/registry/nepali/lib/nepali-events"
import { useToday } from "@/registry/nepali/lib/use-now"

export interface NepaliEventCalendarProps<
  Event extends NepaliEvent = NepaliEvent,
> {
  /** Your events and holidays. The calendar brings none of its own. */
  events: readonly Event[]
  /** A day in the month to open on. The current month by default. */
  defaultMonth?: Date
  /** Called with the first day of the month that is turned to. */
  onMonthChange?: (month: Date) => void
  /** Called when a day is chosen, and with undefined when it is let go. */
  onSelectDate?: (date: Date | undefined) => void
  /** Draws an event in the list, in place of its title and description. */
  renderEvent?: (event: Event) => React.ReactNode
  /** Show the AD dates in small print. */
  showGregorian?: boolean
  /** The clock that says which day a moment is on, and which is today. */
  timeZone?: string
  locale?: NepaliLocale
  className?: string
}

const TEXT = {
  en: {
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    today: "Today",
    previous: "Previous month",
    next: "Next month",
    none: "No events.",
    all: "Whole month",
    count: (n: number) => (n === 1 ? "1 event" : `${n} events`),
  },
  ne: {
    weekdays: ["आइत", "सोम", "मङ्गल", "बुध", "बिहि", "शुक्र", "शनि"],
    today: "आज",
    previous: "अघिल्लो महिना",
    next: "अर्को महिना",
    none: "कुनै कार्यक्रम छैन।",
    all: "पूरा महिना",
    count: (n: number) => `${toDevanagariDigits(n)} कार्यक्रम`,
  },
}

/** Bars above each other in a day, before "+2". */
const LANES = 3

const FIRST_MONTH = BS_MIN_YEAR * 12
const LAST_MONTH = BS_MAX_YEAR * 12 + 11

/** Months counted from year 0. */
function toMonth(date: Date) {
  const bs = convertADToBS(date)
  return bs && bs.year * 12 + bs.month
}

const firstDay = (month: number) =>
  convertBSToAD({ year: Math.floor(month / 12), month: month % 12, day: 1 })!

const colorOf = ({ color, holiday }: NepaliEvent) =>
  ({ "--event": color ?? (holiday ? "var(--saturday)" : "var(--primary)") }) as React.CSSProperties

/** A month in BS with your events on it, and a list of them below. */
export function NepaliEventCalendar<Event extends NepaliEvent>({
  events,
  defaultMonth,
  onMonthChange,
  onSelectDate,
  renderEvent,
  showGregorian = true,
  timeZone,
  locale = "en",
  className,
}: NepaliEventCalendarProps<Event>) {
  const text = TEXT[locale]
  const today = useToday(timeZone)
  const [turned, setTurned] = React.useState(
    defaultMonth ? toMonth(defaultMonth) : null
  )
  const [selected, setSelected] = React.useState<Date>()
  const [focused, setFocused] = React.useState<number>()
  const gridRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const placed = React.useMemo(
    () => placeEvents(events, timeZone),
    [events, timeZone]
  )

  // Once the month it is in has been drawn.
  const moved = React.useRef(false)
  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-day="${focused}"]`)
      ?.focus()
  }, [focused])

  const month = turned ?? (today && toMonth(today))
  // Only a browser knows the current month.
  if (month === null) {
    return (
      <div
        data-slot="nepali-event-calendar"
        className={cn("min-h-96 w-full", className)}
      />
    )
  }

  const first = firstDay(month)
  const days = getDaysInBSMonth(Math.floor(month / 12), month % 12)!
  const last = addDays(first, days - 1)
  const firstNumber = toDayNumber(first)
  const start = addDays(first, -first.getDay())
  const weeks = Array.from(
    { length: Math.ceil((first.getDay() + days) / 7) },
    (_, week) =>
      Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day))
  )
  const isInMonth = (day: number) =>
    day >= firstNumber && day < firstNumber + days

  // The one day that Tab comes to.
  const candidates = [focused, selected && toDayNumber(selected), today && toDayNumber(today)]
  const tabStop =
    candidates.find((day) => typeof day === "number" && isInMonth(day)) ??
    firstNumber

  const listed = placed.filter(({ start, end }) =>
    selected
      ? start <= toDayNumber(selected) && end >= toDayNumber(selected)
      : start < firstNumber + days && end >= firstNumber
  )

  function turn(to: number) {
    if (to < FIRST_MONTH || to > LAST_MONTH || to === month) return
    setTurned(to)
    setSelected(undefined)
    setFocused(undefined)
    if (selected) onSelectDate?.(undefined)
    onMonthChange?.(firstDay(to))
  }

  function select(date: Date) {
    const isSame = selected && toDayNumber(selected) === toDayNumber(date)
    setSelected(isSame ? undefined : date)
    onSelectDate?.(isSame ? undefined : date)
  }

  function handleKeyDown(event: React.KeyboardEvent, date: Date) {
    const inMonth = toDayNumber(date) - firstNumber
    const sameDay = (to: number) => {
      const length = getDaysInBSMonth(Math.floor(to / 12), to % 12)
      return length
        ? addDays(firstDay(to), Math.min(inMonth, length - 1))
        : undefined
    }
    const moves: Record<string, () => Date | undefined> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -date.getDay()),
      End: () => addDays(date, 6 - date.getDay()),
      PageUp: () => sameDay(month! - 1),
      PageDown: () => sameDay(month! + 1),
    }
    const next = moves[event.key]?.()
    if (!next) return
    event.preventDefault()
    const to = toMonth(next)
    if (to === null) return
    turn(to)
    setFocused(toDayNumber(next))
    moved.current = true
  }

  const digits = (value: number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const sameYear = first.getFullYear() === last.getFullYear()
  const navButton = cn(buttonVariants({ variant: "outline" }), "size-9 p-0")

  return (
    <div
      data-slot="nepali-event-calendar"
      className={cn("@container w-full", className)}
    >
      <div className="flex items-center gap-1.5 pb-3">
        <div aria-live="polite" className="mr-auto min-w-0">
          <p id={id} className="text-lg leading-tight font-semibold">
            {formatBSDate(first, "LLLL yyyy", locale)}
          </p>
          <p className="text-xs text-muted-foreground">
            {format(first, sameYear ? "MMM" : "MMM yyyy")}/
            {format(last, "MMM yyyy")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => today && turn(toMonth(today) ?? month)}
          className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}
        >
          {text.today}
        </button>
        <button
          type="button"
          aria-label={text.previous}
          title={text.previous}
          disabled={month === FIRST_MONTH}
          onClick={() => turn(month - 1)}
          className={navButton}
        >
          <ChevronLeftIcon aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          aria-label={text.next}
          title={text.next}
          disabled={month === LAST_MONTH}
          onClick={() => turn(month + 1)}
          className={navButton}
        >
          <ChevronRightIcon aria-hidden className="size-4" />
        </button>
      </div>
      <div
        ref={gridRef}
        role="grid"
        aria-labelledby={id}
        className="overflow-hidden rounded-md border bg-card text-card-foreground"
      >
        <div role="row" className="grid grid-cols-7 border-b bg-muted/50">
          {text.weekdays.map((name, i) => (
            <span
              key={name}
              role="columnheader"
              className={cn(
                "truncate py-1.5 text-center text-xs font-medium @xl:text-sm",
                i === 6 && "text-saturday"
              )}
            >
              {name}
            </span>
          ))}
        </div>
        {weeks.map((week) => {
          const weekStart = toDayNumber(week[0])
          const bars = layoutWeek(placed, weekStart)
          return (
            <div
              key={weekStart}
              role="row"
              className="relative grid grid-cols-7 not-last:border-b"
            >
              {week.map((date, column) => {
                const day = weekStart + column
                const here = bars.filter(
                  (bar) =>
                    bar.column <= column && bar.column + bar.span > column
                )
                const isRed =
                  column === 6 || here.some(({ placed }) => placed.event.holiday)
                const isSelected =
                  selected !== undefined && toDayNumber(selected) === day
                const isToday = today !== null && toDayNumber(today) === day
                const hidden = here.filter(({ lane }) => lane >= LANES).length
                return (
                  <div
                    key={day}
                    role="gridcell"
                    aria-selected={isSelected}
                    className="border-r nth-7:border-r-0"
                  >
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === tabStop ? 0 : -1}
                      disabled={!isInMonth(day)}
                      aria-pressed={isSelected}
                      aria-current={isToday ? "date" : undefined}
                      aria-label={[
                        formatBSDate(date, "PPPP", locale),
                        here.length > 0 && text.count(here.length),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                      onClick={() => {
                        setFocused(day)
                        select(date)
                      }}
                      onKeyDown={(event) => handleKeyDown(event, date)}
                      className={cn(
                        "relative flex h-14 w-full flex-col items-center justify-between px-1.5 py-1 outline-none hover:bg-accent focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none @xl:h-29 @xl:items-start",
                        isToday && "bg-muted",
                        isRed && "text-saturday",
                        !isInMonth(day) && "text-muted-foreground opacity-50"
                      )}
                    >
                      <span className="flex w-full items-center justify-center @xl:justify-between">
                        <span
                          className={cn(
                            "relative flex h-7 min-w-7 items-center justify-center leading-none font-medium @max-xl:mt-1.5 @max-xl:text-[0.9375rem]",
                            isSelected && "font-bold"
                          )}
                        >
                          {isSelected && <PenRing />}
                          {digits(convertADToBS(date)?.day ?? date.getDate())}
                        </span>
                        {showGregorian && (
                          <span className="absolute top-0.5 right-1 text-[0.5625rem] leading-none text-muted-foreground @xl:static @xl:text-xs">
                            {date.getDate()}
                          </span>
                        )}
                      </span>
                      <span className="flex h-2 gap-0.5 @xl:hidden">
                        {here.slice(0, 3).map(({ placed }) => (
                          <span
                            key={placed.event.id}
                            style={colorOf(placed.event)}
                            className="size-1.5 rounded-full bg-(--event)"
                          />
                        ))}
                      </span>
                      {hidden > 0 && (
                        <span className="hidden text-xs leading-none text-muted-foreground @xl:block">
                          +{digits(hidden)}
                        </span>
                      )}
                    </button>
                  </div>
                )
              })}
              {/* The days say how many there are, and the list below which. */}
              <div aria-hidden className="pointer-events-none @max-xl:hidden">
                {bars
                  .filter(({ lane }) => lane < LANES)
                  .map(({ placed, column, span, lane, isStart, isEnd }) => (
                    <span
                      key={placed.event.id}
                      style={{
                        ...colorOf(placed.event),
                        left: `calc(${(column / 7) * 100}% + ${isStart ? 3 : 0}px)`,
                        width: `calc(${(span / 7) * 100}% - ${(isStart ? 3 : 0) + (isEnd ? 4 : 0)}px)`,
                        top: `${2.125 + lane * 1.375}rem`,
                      }}
                      className={cn(
                        "absolute z-10 h-5 truncate bg-[color-mix(in_oklab,var(--event)_20%,var(--card))] px-1.5 text-xs leading-5 font-medium text-foreground",
                        isStart && "rounded-l-sm border-l-3 border-(--event)",
                        isEnd && "rounded-r-sm"
                      )}
                    >
                      {placed.event.title}
                    </span>
                  ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="pt-4">
        <div className="flex min-h-8 items-center justify-between gap-2 pb-1">
          <p aria-live="polite" className="font-semibold">
            {selected
              ? formatBSDate(selected, "PPPP", locale)
              : formatBSDate(first, "LLLL", locale)}
          </p>
          {selected && (
            <button
              type="button"
              onClick={() => select(selected)}
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "h-8 px-2 font-normal text-muted-foreground"
              )}
            >
              {text.all}
            </button>
          )}
        </div>
        {listed.length === 0 ? (
          <p className="text-sm text-muted-foreground">{text.none}</p>
        ) : (
          <ul className="divide-y">
            {listed.map((item) => (
              <li
                key={item.event.id}
                style={colorOf(item.event)}
                className="flex gap-3 py-2.5"
              >
                <span
                  aria-hidden
                  className="w-1 shrink-0 rounded-full bg-(--event)"
                />
                <div className="min-w-0 flex-1 leading-snug">
                  {renderEvent ? (
                    renderEvent(item.event)
                  ) : (
                    <>
                      {item.event.href ? (
                        <a
                          href={item.event.href}
                          className="rounded-sm font-medium underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {item.event.title}
                        </a>
                      ) : (
                        <p className="font-medium">{item.event.title}</p>
                      )}
                      {item.event.description && (
                        <p className="text-sm">{item.event.description}</p>
                      )}
                    </>
                  )}
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {when(item, locale)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/** "Poush 11 – Poush 14", or "Poush 11, 10:30 AM". */
function when({ from, to, start, end, hasTime }: PlacedEvent, locale: NepaliLocale) {
  const day = formatBSDate(from, "MMMM d", locale)
  if (end > start) return `${day} – ${formatBSDate(to, "MMMM d", locale)}`
  if (!hasTime) return day
  return `${day}, ${formatBSDate(from, locale === "ne" ? "H:mm" : "h:mm a", locale)}`
}

/** The loop people draw around a date on a paper calendar. */
function PenRing() {
  return (
    <svg
      viewBox="0 0 46 40"
      fill="none"
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 aspect-[46/40] h-8 max-w-none -translate-1/2 text-primary"
    >
      <path
        d="M36 4C24-1 5 5 3 19c-2 13 12 19 24 17 12-1 18-10 16-19C41 7 28 2 11 9"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray={1}
        className="transition-[stroke-dashoffset] duration-300 ease-out [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
      />
    </svg>
  )
}
