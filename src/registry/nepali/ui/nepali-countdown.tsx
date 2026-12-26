"use client"

import * as React from "react"
import { cn } from "cn"

import {
  formatBSDate,
  inTimeZone,
  toDayNumber,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  readDate,
  type DateValue,
} from "@/registry/nepali/lib/nepali-relative-time"
import { useNow } from "@/registry/nepali/lib/use-now"

export interface NepaliCountdownProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** A day, such as "2027-04-02", or a moment with a time. */
  until: DateValue
  /** What is awaited, such as "SEE सुरु हुन". */
  label?: React.ReactNode
  /**
   * "text" says the largest unit: "12 days left". "boxes" counts days, hours,
   * minutes and seconds.
   */
  variant?: "text" | "boxes"
  /** Shown when the time has come. */
  done?: React.ReactNode
  /** The clock that says when a day begins, such as "Asia/Kathmandu". */
  timeZone?: string
  locale?: NepaliLocale
}

const UNITS = [
  { ms: 86_400_000, one: "day", many: "days", ne: "दिन" },
  { ms: 3_600_000, one: "hour", many: "hours", ne: "घण्टा" },
  { ms: 60_000, one: "minute", many: "minutes", ne: "मिनेट" },
  { ms: 1000, one: "second", many: "seconds", ne: "सेकेन्ड" },
] as const

/** "SEE सुरु हुन १२ दिन बाँकी": the days or seconds that are left. */
export function NepaliCountdown({
  until,
  label,
  variant = "text",
  done,
  timeZone,
  locale = "en",
  className,
  ...props
}: NepaliCountdownProps) {
  const now = useNow(variant === "boxes")
  const date = readDate(until, timeZone)
  if (!date) return null

  const digits = (value: number | string) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const name = (unit: (typeof UNITS)[number], count: number) =>
    locale === "ne" ? unit.ne : count === 1 ? unit.one : unit.many
  const say = (unit: (typeof UNITS)[number], count: number) =>
    `${digits(count)} ${name(unit, count)}`

  // A day is counted from midnight to midnight on the clock of the reader.
  const local =
    now === null
      ? null
      : timeZone
        ? inTimeZone(new Date(now), timeZone)
        : new Date(now)
  const left =
    now === null || local === null
      ? 0
      : date.isDay
        ? date.local.getTime() - local.getTime()
        : date.moment.getTime() - now
  const days =
    local === null ? 0 : toDayNumber(date.local) - toDayNumber(local)
  const isDone = now !== null && left <= 0
  const inFull = formatBSDate(date.local, "PPP", locale)

  let text: string
  if (now === null) text = inFull
  // 23 hours on, "1 day left" is truer than "23 hours" for a day.
  else if (date.isDay) text = say(UNITS[0], days)
  else {
    const unit = UNITS.slice(0, 3).find(({ ms }) => left >= ms) ?? UNITS[2]
    // Rounded down, so that nobody counts on time that isn't there.
    text = say(unit, Math.max(1, Math.floor(left / unit.ms)))
  }
  if (now !== null) text += locale === "ne" ? " बाँकी" : " left"

  const isToday = date.isDay && isDone && days === 0
  const ended =
    done ??
    (locale === "ne" ? (isToday ? "आज" : "समय सकियो") : isToday ? "Today" : "Time is up")

  // Words go into a sentence, where a `<div>` is not allowed.
  const isText = variant === "text" || isDone
  const Root = isText ? "span" : "div"
  return (
    <Root
      data-slot="nepali-countdown"
      role="timer"
      title={now === null ? undefined : inFull}
      className={cn("tabular-nums", className)}
      {...props}
    >
      {isText ? (
        <>
          {label && <>{label} </>}
          <span className="font-semibold">{isDone ? ended : text}</span>
        </>
      ) : (
        <>
          {label && <p className="mb-2 text-center font-medium">{label}</p>}
          <span className="sr-only">{text}</span>
          <div aria-hidden className="flex justify-center gap-2">
            {UNITS.map((unit, i) => {
              const above = UNITS[i - 1]?.ms
              const count = Math.floor((above ? left % above : left) / unit.ms)
              const shown = String(count).padStart(2, "0")
              return (
                <div
                  key={unit.one}
                  className="min-w-16 rounded-md border bg-card px-2 pt-3 pb-2 text-center text-card-foreground"
                >
                  <span className="block overflow-hidden text-3xl leading-none font-bold">
                    {/* A new element each time, so that it slides in. */}
                    <span
                      key={shown}
                      className="block transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none starting:-translate-y-2 starting:opacity-0"
                    >
                      {now === null ? "–" : digits(shown)}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-xs text-muted-foreground">
                    {name(unit, count)}
                  </span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </Root>
  )
}
