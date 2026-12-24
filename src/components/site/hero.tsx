"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { format } from "date-fns"

import { InstallSlip } from "@/components/site/install-slip"
import { Scenery } from "@/components/site/scenery"
import { Sheet } from "@/components/site/sheet"
import { convertADToBS, formatBSDate } from "@/registry/nepali/lib/nepali-date"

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

const subscribe = () => () => {}

function yearInNepal() {
  const now = new Date().toLocaleString("en-US", { timeZone: "Asia/Kathmandu" })
  return convertADToBS(new Date(now))?.year ?? 2083
}

export function Hero() {
  // The page is prerendered; the browser corrects the year after New Year.
  const year = React.useSyncExternalStore(subscribe, yearInNepal, () => 2083)
  const [date, setDate] = React.useState<Date>()

  return (
    <Sheet>
      <div className="relative isolate flex min-h-[34rem] flex-col justify-between gap-10 overflow-hidden bg-linear-to-b from-(--sky) to-(--horizon) to-70% px-4 pt-10 pb-6 sm:min-h-[31rem] sm:px-10 sm:pt-14 sm:pb-8">
        <div className="absolute inset-x-0 bottom-0 -z-10 h-46 bg-(--hill-near) sm:hidden" />
        <Scenery className="absolute inset-x-0 bottom-46 -z-10 h-48 w-full sm:bottom-0 sm:h-full" />
        <div className="max-w-[34rem]">
          <h1 className="font-title text-[clamp(2.5rem,5.4vw,4rem)] leading-[1.05]">
            It’s {year} in Nepal
          </h1>
          <p className="mt-3 max-w-[25rem] text-lg leading-snug sm:text-xl">
            Form fields for Nepal: Bikram Sambat dates, fiscal years and
            addresses. People fill in what they know, and your code gets
            ordinary values.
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
