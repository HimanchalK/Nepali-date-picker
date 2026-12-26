"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { useLanguage } from "@/lib/language"

// These pages are prerendered, so an inline calendar would highlight the day
// of the build. Render it in the browser only.
const NepaliCalendar = dynamic(
  () =>
    import("@/registry/nepali/ui/nepali-calendar").then(
      (module) => module.NepaliCalendar
    ),
  { ssr: false, loading: () => <div className="h-[370px]" /> }
)

export function CalendarDemo() {
  const { locale } = useLanguage()
  const [date, setDate] = React.useState<Date | undefined>(() => new Date())
  return (
    <NepaliCalendar
      mode="single"
      selected={date}
      onSelect={setDate}
      locale={locale}
      captionLayout="dropdown"
    />
  )
}
