"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"

/** Starts on today, so it must only be rendered in the browser. */
export function FormCalendar({
  value,
  onValueChange,
}: {
  /** "today" stands for the day it is where the page is read. */
  value: Date | "today" | undefined
  onValueChange: (value: Date) => void
}) {
  const { locale } = useLanguage()
  const [today] = React.useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  })
  return (
    <NepaliCalendar
      mode="single"
      locale={locale}
      selected={value === "today" ? today : value}
      onSelect={(_, day) => onValueChange(day)}
      className="w-full p-0 [--cell-height:--spacing(9)] [--cell-size:0px]"
      classNames={{
        month: "flex min-w-0 flex-1 flex-col gap-1",
        month_grid: "w-full border-collapse",
      }}
    />
  )
}
