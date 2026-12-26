"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"

import { ROLL, useStudentColumns } from "@/components/docs/demos/shared"
import { useLanguage } from "@/lib/language"
import { NepaliDataTable } from "@/registry/nepali/ui/nepali-data-table"
import { NepaliDateFilter } from "@/registry/nepali/ui/nepali-date-filter"

export function DateFilterDemo() {
  const { locale, say } = useLanguage()
  const [range, setRange] = React.useState<DateRange>()
  const bills = ROLL.filter(({ joined }) => {
    const date = new Date(`${joined}T00:00`)
    return !range?.from || (date >= range.from && date <= (range.to ?? range.from))
  })
  return (
    <div className="w-full space-y-4">
      <NepaliDateFilter
        value={range}
        onValueChange={setRange}
        presets={["this-month", "this-fiscal-year", "last-fiscal-year"]}
        locale={locale}
      />
      <NepaliDataTable
        caption={say("Students who joined")}
        columns={useStudentColumns()}
        rows={bills}
        emptyText={say("Nobody joined in this period.")}
        locale={locale}
      />
    </div>
  )
}
