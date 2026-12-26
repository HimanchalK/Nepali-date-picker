"use client"

import * as React from "react"

import { useOpened } from "@/components/docs/use-opened"
import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useLanguage } from "@/lib/language"
import { cn } from "@/lib/utils"
import { formatBSDate, parseBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliWheelPicker } from "@/registry/nepali/ui/nepali-wheel-picker"

/** Birth dates end today, which is only known in the browser. */
export function WheelDemo() {
  const { locale, say } = useLanguage()
  const opened = useOpened()
  return (
    <NepaliWheelPicker
      aria-label={say("Date of birth")}
      startAt={parseBSDate("2060-01-01")!}
      max={opened ? new Date(opened) : undefined}
      locale={locale}
    />
  )
}

export function WheelPopoverDemo() {
  const { locale, say } = useLanguage()
  const [date, setDate] = React.useState<Date>()
  return (
    <Popover>
      <PopoverTrigger
        className={cn(buttonVariants({ variant: "outline" }), "min-w-56")}
      >
        {date ? formatBSDate(date, "PPP", locale) : say("Date of birth")}
      </PopoverTrigger>
      <PopoverContent aria-label={say("Date of birth")} className="w-80 p-0">
        <NepaliWheelPicker
          locale={locale}
          value={date}
          onValueChange={setDate}
          className="border-0"
        />
      </PopoverContent>
    </Popover>
  )
}
