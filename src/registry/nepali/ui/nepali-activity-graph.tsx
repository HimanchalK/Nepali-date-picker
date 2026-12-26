"use client"

import * as React from "react"
import { cn } from "cn"
import { addDays } from "date-fns"

import {
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  getDaysInBSMonth,
  toDayNumber,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  readDate,
  type DateValue,
} from "@/registry/nepali/lib/nepali-relative-time"
import { useToday } from "@/registry/nepali/lib/use-now"

export interface ActivityDay {
  date: DateValue
  /** How much there was. Several of the same day are added up. */
  count: number
  /** Any CSS colour, in place of a shade by count, such as red for "absent". */
  color?: string
  /** Said in place of the count, such as "Absent". */
  label?: string
}

export interface NepaliActivityGraphProps {
  /** Days without anything can be left out. Keep the array the same between renders. */
  days: readonly ActivityDay[]
  /** How many BS months to show. */
  months?: number
  /** A day in the last month to show. Today by default. */
  until?: Date
  /** The count of the darkest shade. The highest one there is by default. */
  max?: number
  /** Says a count: `(count) => `${count} km``. */
  formatCount?: (count: number) => string
  /** What the shades or colours mean. By default "Less" to "More". */
  legend?: readonly { color: string; label: string }[]
  onSelectDate?: (date: Date) => void
  timeZone?: string
  locale?: NepaliLocale
  className?: string
  /** Names the graph, for screen readers. */
  "aria-label": string
}

const TEXT = {
  en: {
    less: "Less",
    more: "More",
    hint: "Choose a day to see it.",
    weekdays: ["Sun", "Tue", "Thu", "Sat"],
  },
  ne: {
    less: "कम",
    more: "धेरै",
    hint: "हेर्न दिन छान्नुहोस्।",
    weekdays: ["आइत", "मङ्गल", "बिहि", "शनि"],
  },
}

/** Four shades of the primary colour, after the empty one. */
const SHADES = [
  "var(--muted)",
  ...[35, 58, 80, 100].map(
    (part) => `color-mix(in oklab, var(--primary) ${part}%, var(--card))`
  ),
]

/** 0 for nothing, and 1 to 4 in equal steps up to the highest count. */
export const getShade = (count: number, max: number) =>
  count <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((count / max) * 4)))

/** The first day and length of BS months, up to the one of a date. */
export function getActivityMonths(until: Date, count: number) {
  const bs = convertADToBS(until)
  if (!bs) return []
  const last = bs.year * 12 + bs.month
  return Array.from({ length: count }, (_, i) => {
    const index = last - count + 1 + i
    const [year, month] = [Math.floor(index / 12), index % 12]
    const first = convertBSToAD({ year, month, day: 1 })
    const length = getDaysInBSMonth(year, month)
    return first && length ? { first, length } : null
  }).filter((month) => month !== null)
}

/** A square for each day, by BS month: attendance, habits or sales. */
export function NepaliActivityGraph({
  days,
  months = 12,
  until,
  max,
  formatCount,
  legend,
  onSelectDate,
  timeZone,
  locale = "en",
  className,
  "aria-label": ariaLabel,
}: NepaliActivityGraphProps) {
  const text = TEXT[locale]
  const today = useToday(timeZone)
  const [active, setActive] = React.useState<number>()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const digits = (value: number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)

  const byDay = React.useMemo(() => {
    const byDay = new Map<number, Omit<ActivityDay, "date">>()
    for (const { date, count, ...rest } of days) {
      const read = readDate(date, timeZone)
      if (!read) continue
      const day = toDayNumber(read.local)
      const before = byDay.get(day)
      byDay.set(day, {
        ...before,
        ...rest,
        count: (before?.count ?? 0) + count,
      })
    }
    return byDay
  }, [days, timeZone])

  // Only a browser knows which months are the last ones.
  const end = until ?? today
  const shown = end ? getActivityMonths(end, months) : []
  const first = shown.length ? toDayNumber(shown[0].first) : 0
  const lastMonth = shown.at(-1)
  const last = lastMonth
    ? toDayNumber(lastMonth.first) + lastMonth.length - 1
    : 0
  const todayNumber = today ? toDayNumber(today) : undefined
  const top =
    max ??
    Math.max(
      1,
      ...[...byDay].map(([day, { count }]) =>
        day >= first && day <= last ? count : 0
      )
    )

  // The newest months are the ones to see, if there is no room for all.
  React.useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollLeft = 1e6
  }, [last])

  const describe = (day: number) => {
    const { count, label } = byDay.get(day) ?? { count: 0 }
    return label ?? formatCount?.(count) ?? digits(count)
  }
  const dateOf = (day: number) => addDays(shown[0].first, day - first)

  const isShown = (day?: number) =>
    day !== undefined && day >= first && day <= last
  const tabStop = isShown(active)
    ? active
    : isShown(todayNumber)
      ? todayNumber
      : last

  function handleKeyDown(event: React.KeyboardEvent, day: number) {
    const moves: Record<string, number> = {
      ArrowUp: day - 1,
      ArrowDown: day + 1,
      ArrowLeft: day - 7,
      ArrowRight: day + 7,
      Home: first,
      End: last,
    }
    const to = moves[event.key]
    if (to === undefined) return
    event.preventDefault()
    const next = Math.max(first, Math.min(last, to))
    scrollRef.current
      ?.querySelector<HTMLElement>(`[data-day="${next}"]`)
      ?.focus()
  }

  return (
    <div
      data-slot="nepali-activity-graph"
      className={cn("w-full min-w-0 text-xs", className)}
    >
      <div className="flex gap-2">
        <div
          aria-hidden
          className="mt-5 grid h-26 grid-rows-7 gap-[3px] text-[0.6875rem] leading-3 text-muted-foreground"
        >
          {text.weekdays.map((name, i) => (
            <span key={name} style={{ gridRow: i * 2 + 1 }}>
              {name}
            </span>
          ))}
        </div>
        <div
          ref={scrollRef}
          role="group"
          aria-label={ariaLabel}
          className="flex min-h-32 min-w-0 flex-1 gap-2.5 overflow-x-auto p-0.5 pb-2"
        >
          {shown.map((month) => {
            const start = toDayNumber(month.first)
            const name = formatBSDate(month.first, "LLLL yyyy", locale)
            return (
              <div key={start} role="group" aria-label={name}>
                <p
                  aria-hidden
                  title={name}
                  className="mb-1 h-3.5 leading-none whitespace-nowrap text-muted-foreground"
                >
                  {formatBSDate(month.first, "LLL", locale)}
                </p>
                <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
                  {Array.from({ length: month.length }, (_, i) => {
                    const day = start + i
                    const isFuture =
                      todayNumber !== undefined && day > todayNumber
                    const { count = 0, color } = byDay.get(day) ?? {}
                    return (
                      <button
                        key={day}
                        type="button"
                        data-day={day}
                        data-shade={color ? undefined : getShade(count, top)}
                        tabIndex={day === tabStop ? 0 : -1}
                        aria-label={`${formatBSDate(dateOf(day), "PPP", locale)}: ${describe(day)}`}
                        aria-current={day === todayNumber ? "date" : undefined}
                        onFocus={() => setActive(day)}
                        onMouseEnter={() => setActive(day)}
                        onClick={() => {
                          setActive(day)
                          onSelectDate?.(dateOf(day))
                        }}
                        onKeyDown={(event) => handleKeyDown(event, day)}
                        style={{
                          gridRowStart:
                            i === 0 ? month.first.getDay() + 1 : undefined,
                          backgroundColor:
                            color ?? SHADES[getShade(count, top)],
                        }}
                        className={cn(
                          "size-3 rounded-[3px] outline-none hover:ring-2 hover:ring-foreground/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                          // Days to come are only outlined.
                          isFuture && count === 0 && !color && "border bg-transparent!"
                        )}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-2 flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-muted-foreground">
        {/* Hidden, because the day itself says it to a screen reader. */}
        <p aria-hidden className="tabular-nums">
          {active !== undefined && isShown(active) ? (
            <>
              <span className="font-medium text-foreground">
                {describe(active)}
              </span>
              {" · "}
              {formatBSDate(dateOf(active), "PPP", locale)}
            </>
          ) : (
            text.hint
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {legend ? (
            legend.map(({ color, label }) => (
              <span key={label} className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  style={{ backgroundColor: color }}
                  className="size-3 rounded-[3px]"
                />
                {label}
              </span>
            ))
          ) : (
            <span className="flex items-center gap-[3px]">
              <span className="mr-1">{text.less}</span>
              {SHADES.map((color) => (
                <span
                  key={color}
                  aria-hidden
                  style={{ backgroundColor: color }}
                  className="size-3 rounded-[3px]"
                />
              ))}
              <span className="ml-1">{text.more}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
