"use client"

import * as React from "react"
import { addDays } from "date-fns"

import { useOpened } from "@/components/docs/use-opened"
import { useLanguage } from "@/lib/language"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"
import type { NepaliEvent } from "@/registry/nepali/lib/nepali-events"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"

/** The month of the page's visitor, with events on fixed days of it. */
function useSampleEvents() {
  const opened = useOpened()
  const { say } = useLanguage()
  return React.useMemo(() => {
    const month = nepaliDateLib.startOfMonth!(new Date(opened ?? 0))
    const on = (day: number) => addDays(month, day - 1)
    const events: NepaliEvent[] = [
      { id: 1, title: say("Term exams"), from: on(5), to: on(11), description: say("Classes 6 to 10") },
      { id: 2, title: say("School holiday"), from: on(15), holiday: true },
      { id: 3, title: say("Parents’ meeting"), from: new Date(on(18).setHours(11)), color: "oklch(0.6 0.13 165)" },
      { id: 4, title: say("School trip"), from: on(19), to: on(20), description: say("Lumbini"), color: "oklch(0.6 0.13 165)" },
      { id: 5, title: say("Fees are due"), from: on(8), color: "oklch(0.6 0.2 320)" },
      { id: 6, title: say("Library week"), from: on(20), to: on(26), color: "oklch(0.7 0.15 75)" },
    ]
    return { month, events: opened ? events : [] }
  }, [opened, say])
}

export function EventCalendarDemo() {
  const { locale } = useLanguage()
  const { events } = useSampleEvents()
  return <NepaliEventCalendar events={events} locale={locale} />
}
