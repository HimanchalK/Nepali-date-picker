"use client"

import * as React from "react"
import { format } from "date-fns"

import { useLanguage } from "@/lib/language"
import type { FiscalPeriod } from "@/registry/nepali/lib/nepali-fiscal-year"
import {
  NepaliFiscalYearPicker,
} from "@/registry/nepali/ui/nepali-fiscal-year-picker"

export function FiscalYearDemo() {
  const { locale, t } = useLanguage()
  const [period, setPeriod] = React.useState<FiscalPeriod>()
  return (
    <div className="flex flex-col gap-2">
      <NepaliFiscalYearPicker locale={locale} value={period} onValueChange={setPeriod} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {period
          ? t(
              `Your code gets ${format(period.from, "d MMMM yyyy")} to ${format(period.to, "d MMMM yyyy")}.`,
              `तपाईंको कोडले पाउँछ: ${format(period.from, "d MMMM yyyy")} – ${format(period.to, "d MMMM yyyy")}`
            )
          : t("No period picked yet.", "अवधि छानिएको छैन।")}
      </p>
    </div>
  )
}

export function FiscalYearOnlyDemo() {
  const { locale } = useLanguage()
  return <NepaliFiscalYearPicker smallest="year" locale={locale} />
}
