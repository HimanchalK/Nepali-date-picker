"use client"

import { addDays, format } from "date-fns"

import { useOpened } from "@/components/docs/use-opened"
import { useLanguage } from "@/lib/language"
import { NepaliCountdown } from "@/registry/nepali/ui/nepali-countdown"

/** The day that comes after some days, on the clock of the visitor. */
function useInDays(days: number) {
  const opened = useOpened()
  return opened ? format(addDays(new Date(opened), days), "yyyy-MM-dd") : null
}

export function CountdownDemo() {
  const { locale, say } = useLanguage()
  const day = useInDays(12)
  return (
    <p className="min-h-8 text-xl">
      {day && <NepaliCountdown until={day} label={say("SEE starts")} locale={locale} />}
    </p>
  )
}

export function CountdownBoxesDemo() {
  const { locale, say } = useLanguage()
  const day = useInDays(5)
  return (
    <div className="min-h-32">
      {day && (
        <NepaliCountdown
          variant="boxes"
          until={day}
          label={say("Admission closes")}
          locale={locale}
        />
      )}
    </div>
  )
}
