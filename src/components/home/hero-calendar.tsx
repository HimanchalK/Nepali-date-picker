"use client"

import * as React from "react"

import { Value, dateCode } from "@/components/home/value"
import {
  formatBSDate,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"

/** Starts on today, so it must only be rendered in the browser. */
export function HeroCalendar({ locale }: { locale: NepaliLocale }) {
  const [date, setDate] = React.useState<Date | undefined>(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  })
  return (
    <>
      <NepaliCalendar
        mode="single"
        required
        locale={locale}
        selected={date}
        onSelect={setDate}
        className="w-full p-0 [--cell-height:--spacing(12)] [--cell-size:0px]"
        classNames={{
          month: "flex min-w-0 flex-1 flex-col gap-3",
          month_grid: "w-full border-collapse",
        }}
      />
      {date && (
        <div aria-live="polite">
          <p lang={locale} className="mt-4 text-lg leading-snug font-medium">
            {formatBSDate(date, "PPPP", locale)}
          </p>
          <Value className="mt-0.5">{dateCode(date)}</Value>
        </div>
      )}
    </>
  )
}
