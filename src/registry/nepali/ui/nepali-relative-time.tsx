"use client"

import * as React from "react"
import { cn } from "cn"

import { formatBSDate, type NepaliLocale } from "@/registry/nepali/lib/nepali-date"
import {
  formatRelativeTime,
  readDate,
  type DateValue,
} from "@/registry/nepali/lib/nepali-relative-time"

export interface NepaliRelativeTimeProps
  extends Omit<React.ComponentProps<"time">, "dateTime" | "children"> {
  /** A Date, "2024-04-27", or a timestamp such as "2024-04-27T09:30:00Z". */
  value: DateValue | null | undefined
  locale?: NepaliLocale
  /**
   * The smallest unit. "day" says today, yesterday or "3 days ago", for dates
   * without a time.
   */
  smallest?: "minute" | "day"
  /** The clock that decides when a day ends, such as "Asia/Kathmandu". */
  timeZone?: string
  /** Shown when there is no date. */
  fallback?: React.ReactNode
}

// One clock for the whole page, however many of these are on it.
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined
let now = 0

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    now = Date.now()
    timer = setInterval(() => {
      now = Date.now()
      listeners.forEach((listener) => listener())
    }, 30_000)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) clearInterval(timer)
  }
}

/**
 * "3 days ago" or "३ दिन अघि", kept up to date. A server doesn't know when its
 * page will be read, so it writes the BS date, which the browser replaces.
 */
export function NepaliRelativeTime({
  value,
  locale = "en",
  smallest,
  timeZone,
  fallback = "–",
  className,
  ...props
}: NepaliRelativeTimeProps) {
  const present = React.useSyncExternalStore(
    subscribe,
    () => (now ||= Date.now()),
    () => null
  )
  const date = readDate(value, timeZone)
  if (!date) return <>{fallback}</>
  const inFull = formatBSDate(date.local, "PPP", locale)
  return (
    <time
      data-slot="nepali-relative-time"
      dateTime={
        date.isDay ? String(value).trim() : date.moment.toISOString()
      }
      title={inFull || undefined}
      className={cn("tabular-nums", className)}
      {...props}
    >
      {present === null
        ? inFull
        : formatRelativeTime(value, { now: present, locale, smallest, timeZone })}
    </time>
  )
}
