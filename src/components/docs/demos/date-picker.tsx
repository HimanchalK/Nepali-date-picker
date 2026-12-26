"use client"

import * as React from "react"
import { format } from "date-fns"
import type { DateRange } from "react-day-picker"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/language"
import { convertBSToAD } from "@/registry/nepali/lib/nepali-date"
import {
  NepaliDatePicker,
  NepaliDateRangePicker,
} from "@/registry/nepali/ui/nepali-date-picker"

export function DatePickerDemo() {
  const { locale, t } = useLanguage()
  const [date, setDate] = React.useState<Date>()
  return (
    <div className="flex flex-col gap-2">
      <NepaliDatePicker locale={locale} value={date} onValueChange={setDate} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {date
          ? t(`Your code gets ${format(date, "d MMMM yyyy")}.`, `तपाईंको कोडले पाउँछ: ${format(date, "d MMMM yyyy")}`)
          : t("No date picked yet.", "मिति छानिएको छैन।")}
      </p>
    </div>
  )
}

export function RangeDemo() {
  const { locale } = useLanguage()
  const [range, setRange] = React.useState<DateRange>()
  return <NepaliDateRangePicker locale={locale} value={range} onValueChange={setRange} />
}

export function ShortcutsDemo() {
  const { locale } = useLanguage()
  return (
    <NepaliDateRangePicker locale={locale} shortcuts disabled={(date) => date > new Date()} />
  )
}

export function DateOfBirthDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="w-56">
      <FieldLabel htmlFor="birth-date">{say("Date of birth")}</FieldLabel>
      <NepaliDatePicker
        id="birth-date"
        captionLayout="dropdown"
        placeholder={say("Select date")}
        locale={locale}
        className="w-full"
        disabled={(date) => date > new Date()}
      />
    </Field>
  )
}

export function TimeDemo() {
  const { locale, say } = useLanguage()
  return (
    <FieldGroup className="max-w-sm flex-row">
      <Field>
        <FieldLabel htmlFor="time-demo-date">{say("Date")}</FieldLabel>
        <NepaliDatePicker id="time-demo-date" locale={locale} className="w-full" />
      </Field>
      <Field className="w-32">
        <FieldLabel htmlFor="time-demo-time">{say("Time")}</FieldLabel>
        <Input
          type="time"
          id="time-demo-time"
          defaultValue="10:30"
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden"
        />
      </Field>
    </FieldGroup>
  )
}

export function NepaliDemo() {
  return <NepaliDatePicker locale="ne" captionLayout="dropdown" />
}

const YEAR_START = convertBSToAD({ year: 2083, month: 0, day: 1 })!
const YEAR_END = convertBSToAD({ year: 2083, month: 11, day: 30 })!

export function LimitsDemo() {
  const { locale } = useLanguage()
  return (
    <NepaliDatePicker
      locale={locale}
      startMonth={YEAR_START}
      endMonth={YEAR_END}
      disabled={[
        { before: YEAR_START },
        { after: YEAR_END },
        { dayOfWeek: [6] },
      ]}
    />
  )
}
