import * as React from "react"

import { inTimeZone } from "@/registry/nepali/lib/nepali-date"

/** One clock for the whole page, however many components read it. */
function createClock(every: number) {
  const listeners = new Set<() => void>()
  let timer: ReturnType<typeof setInterval> | undefined
  let now = 0
  return {
    subscribe(listener: () => void) {
      if (listeners.size === 0) {
        now = Date.now()
        timer = setInterval(() => {
          now = Date.now()
          listeners.forEach((listener) => listener())
        }, every)
      }
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) clearInterval(timer)
      }
    },
    read: () => (now ||= Date.now()),
  }
}

const slow = createClock(30_000)
const fast = createClock(1000)

/**
 * The time in milliseconds, kept up to date every 30 seconds, or every second.
 * Null on a server, which doesn't know when its page will be read.
 */
export function useNow(everySecond = false): number | null {
  const clock = everySecond ? fast : slow
  return React.useSyncExternalStore(clock.subscribe, clock.read, () => null)
}

/** Local midnight of today, or null on a server. Changes only at midnight. */
export function useToday(timeZone?: string): Date | null {
  const today = React.useSyncExternalStore(
    slow.subscribe,
    () => {
      const now = new Date(slow.read())
      const local = timeZone ? inTimeZone(now, timeZone) : now
      return new Date(
        local.getFullYear(),
        local.getMonth(),
        local.getDate()
      ).getTime()
    },
    () => null
  )
  return React.useMemo(() => (today === null ? null : new Date(today)), [today])
}
