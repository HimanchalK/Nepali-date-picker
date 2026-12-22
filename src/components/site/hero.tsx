"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { format } from "date-fns"

import { CopyButton } from "@/components/site/copy-button"
import { Sheet } from "@/components/site/sheet"
import { addCommand } from "@/lib/site"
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
  const command = addCommand("nepali-date-picker")

  return (
    <Sheet>
      <div className="grid gap-6 bg-masthead px-5 py-8 text-white sm:px-10 sm:py-10 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-14">
        <h1 className="font-poster text-[clamp(2.25rem,5.2vw,3.75rem)] leading-[1.02]">
          A date picker for Nepal’s calendar
        </h1>
        <div className="space-y-4">
          <p className="max-w-prose text-lg leading-snug">
            Bikram Sambat dates for shadcn/ui. People pick from the patro they
            know, and your code gets an ordinary Date.
          </p>
          <div className="flex items-center gap-2 rounded-md bg-white py-1.5 pr-1.5 pl-3 text-[#17215a]">
            <code className="min-w-0 flex-1 font-mono text-xs leading-snug sm:text-[0.8125rem]">
              {command.split("/").map((part, i) => (
                <React.Fragment key={part}>
                  {i > 0 && (
                    <>
                      /<wbr />
                    </>
                  )}
                  {part}
                </React.Fragment>
              ))}
            </code>
            <CopyButton
              text={command}
              className="bg-[#1d3aa8] text-white focus-visible:ring-offset-2"
            />
          </div>
        </div>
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
        className="px-5 pt-2 pb-6 text-base sm:px-10 sm:pb-8 sm:text-lg"
      >
        {date ? (
          <>
            You marked{" "}
            <strong className="font-bold">{formatBSDate(date, "PPP")}</strong>.
            Your code receives{" "}
            <strong className="font-bold">
              {format(date, "EEEE, d MMMM yyyy")}
            </strong>
            .
          </>
        ) : (
          "Mark a day, the way you would on paper."
        )}
      </p>
    </Sheet>
  )
}
