"use client"

import * as React from "react"
import { addDays } from "date-fns"

import { useOpened } from "@/components/docs/use-opened"
import { useLanguage } from "@/lib/language"
import type { Sample } from "@/lib/samples"
import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-date"
import { NepaliActivityGraph } from "@/registry/nepali/ui/nepali-activity-graph"

/** Made-up days, the same for everybody. */
const noise = (day: number) => Math.abs(Math.sin(day * 12.9898) * 43758.5453) % 1

export function ActivityDemo() {
  const { locale, say, t } = useLanguage()
  const opened = useOpened()
  const days = React.useMemo(
    () =>
      Array.from({ length: opened ? 340 : 0 }, (_, back) => {
        const date = addDays(new Date(opened!), -back)
        const isOff = date.getDay() === 6 || noise(back) < 0.25
        return { date, count: isOff ? 0 : Math.ceil(noise(back + 500) * 9) }
      }),
    [opened]
  )
  return (
    <NepaliActivityGraph
      aria-label={say("Time spent reading")}
      days={days}
      formatCount={(count) => t(
          `${count} ${count === 1 ? "hour" : "hours"}`,
          `${toDevanagariDigits(count)} घण्टा`
        )}
      locale={locale}
    />
  )
}

const ATTENDANCE: Record<string, { color: string; label: Sample }> = {
  present: { color: "oklch(0.7 0.15 155)", label: "Present" },
  absent: { color: "oklch(0.62 0.21 25)", label: "Absent" },
  leave: { color: "oklch(0.8 0.15 85)", label: "Leave" },
}

export function AttendanceDemo() {
  const { locale, say } = useLanguage()
  const opened = useOpened()
  const kinds = React.useMemo(
    () =>
      Object.fromEntries(
        Object.entries(ATTENDANCE).map(([kind, { color, label }]) => [
          kind,
          { color, label: say(label) },
        ])
      ),
    [say]
  )
  const days = React.useMemo(
    () =>
      Array.from({ length: opened ? 130 : 0 }, (_, back) => {
        const date = addDays(new Date(opened!), -back)
        const chance = noise(back + 7)
        const kind = chance < 0.05 ? "absent" : chance < 0.1 ? "leave" : "present"
        return { date, count: 1, ...kinds[kind] }
      }).filter(({ date }) => date.getDay() !== 6),
    [opened, kinds]
  )
  return (
    <NepaliActivityGraph
      aria-label={say("Attendance")}
      locale={locale}
      months={4}
      days={days}
      formatCount={() => say("No class")}
      legend={Object.values(kinds)}
      className="w-auto"
    />
  )
}
