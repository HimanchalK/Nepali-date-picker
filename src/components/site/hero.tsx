"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { format } from "date-fns"

import { InstallSlip } from "@/components/site/install-slip"
import { Flags, Scenery } from "@/components/site/scenery"
import { Sheet } from "@/components/site/sheet"
import { formatBSDate } from "@/registry/nepali/lib/nepali-date"

// Prerendering would print the month of the build, so render in the browser.
const NepaliCalendar = dynamic(
  () =>
    import("@/registry/nepali/ui/nepali-calendar").then(
      (module) => module.NepaliCalendar
    ),
  { ssr: false }
)

/** The picker's own calendar at poster size: only class names are changed. */
const POSTER = {
  root: "w-full",
  months: "relative",
  month: "flex w-full flex-col",
  month_caption: "flex items-end pb-3 sm:pb-5",
  caption_label:
    "font-poster text-[clamp(2.25rem,7vw,5rem)] leading-none text-saturday",
  nav: "absolute top-0 right-0 z-10 flex gap-1 sm:top-2",
  month_grid: "w-full border-collapse",
  weekday:
    "flex-1 pb-2 text-center text-sm font-semibold last:text-saturday sm:text-lg",
}

export function Hero() {
  const [date, setDate] = React.useState<Date>()

  return (
    <Sheet>
      <div className="relative isolate flex min-h-[34.5rem] flex-col justify-between gap-10 overflow-hidden bg-(--sky) px-4 pt-20 pb-6 text-white sm:min-h-[30rem] sm:px-10 sm:pt-12 sm:pb-8">
        <Scenery className="absolute inset-x-0 bottom-0 -z-10 h-3/5 w-full sm:h-full" />
        <Flags className="absolute top-0 right-0 -z-10 w-60 sm:w-1/2" />
        <div className="max-w-[34rem]">
          <h1 className="font-poster text-[clamp(2.4rem,5.6vw,4rem)] leading-[1.02]">
            A date picker for Nepal’s calendar
          </h1>
          <p className="mt-4 max-w-[27rem] text-lg leading-snug font-medium sm:text-xl">
            Your users pick from the patro they grew up with. Your code gets an
            ordinary Date.
          </p>
        </div>
        <InstallSlip item="nepali-date-picker" />
      </div>

      <div className="min-h-[27.5rem] px-3 pt-8 pb-2 sm:min-h-[44rem] sm:px-10 sm:pt-12">
        <NepaliCalendar
          mode="single"
          locale="ne"
          selected={date}
          onSelect={setDate}
          className="w-full p-0 [--cell-height:clamp(3.5rem,8.5vw,6rem)] [--cell-size:0px] [&_[data-slot=gregorian-months]]:mt-1 sm:[&_[data-slot=gregorian-months]]:mt-3 sm:[&_[data-slot=gregorian-months]]:text-xl [&_[data-slot=gregorian-day]]:text-xs sm:[&_[data-slot=gregorian-day]]:right-2 sm:[&_[data-slot=gregorian-day]]:bottom-1.5 sm:[&_[data-slot=gregorian-day]]:text-base [&_td_button]:font-poster [&_td_button]:text-[clamp(1.5rem,4.4vw,3rem)]"
          classNames={POSTER}
          formatters={{
            formatWeekdayName: (day) => formatBSDate(day, "E", "ne"),
          }}
        />
      </div>

      <p
        aria-live="polite"
        className="px-5 pt-3 pb-7 font-hand text-xl leading-snug text-primary sm:px-10 sm:pb-9 sm:text-2xl"
      >
        {date
          ? `${formatBSDate(date, "PPP")} is ${format(date, "EEEE, d MMMM yyyy")}.`
          : "Go on, circle a day."}
      </p>
    </Sheet>
  )
}
