"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import type { DateRange } from "react-day-picker"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  convertBSToAD,
  formatBSDate,
} from "@/registry/nepali/lib/nepali-date"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import {
  NepaliDatePicker,
  NepaliDateRangePicker,
} from "@/registry/nepali/ui/nepali-date-picker"

// These pages are prerendered, so an inline calendar would highlight the day
// of the build. Render it in the browser only.
const NepaliCalendar = dynamic(
  () =>
    import("@/registry/nepali/ui/nepali-calendar").then(
      (module) => module.NepaliCalendar
    ),
  { ssr: false, loading: () => <div className="h-[306px] w-[250px]" /> }
)

export function CalendarDemo({ locale }: { locale?: "en" | "ne" }) {
  const [date, setDate] = React.useState<Date | undefined>(() => new Date())
  return (
    <NepaliCalendar
      mode="single"
      selected={date}
      onSelect={setDate}
      locale={locale}
      className="rounded-md border shadow-sm"
      captionLayout="dropdown"
    />
  )
}

export function DatePickerDemo() {
  const [date, setDate] = React.useState<Date>()
  return (
    <div className="flex flex-col items-center gap-3">
      <NepaliDatePicker value={date} onValueChange={setDate} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {date
          ? `${formatBSDate(date, "yyyy-MM-dd")} BS is ${date.toDateString()}`
          : "The value is a normal Date."}
      </p>
    </div>
  )
}

export function RangeDemo() {
  const [range, setRange] = React.useState<DateRange>()
  return <NepaliDateRangePicker value={range} onValueChange={setRange} />
}

export function DateOfBirthDemo() {
  return (
    <Field className="w-52">
      <FieldLabel htmlFor="date-of-birth">Date of birth</FieldLabel>
      <NepaliDatePicker
        id="date-of-birth"
        captionLayout="dropdown"
        placeholder="Select date"
        className="w-full"
        disabled={{ after: new Date() }}
      />
    </Field>
  )
}

export function InputDemo() {
  return (
    <Field className="w-52">
      <FieldLabel htmlFor="typed-date">Joining date</FieldLabel>
      <NepaliDateInput id="typed-date" />
    </Field>
  )
}

export function TimeDemo() {
  return (
    <FieldGroup className="max-w-sm flex-row">
      <Field>
        <FieldLabel htmlFor="time-demo-date">Date</FieldLabel>
        <NepaliDatePicker id="time-demo-date" className="w-full" />
      </Field>
      <Field className="w-32">
        <FieldLabel htmlFor="time-demo-time">Time</FieldLabel>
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
  return (
    <NepaliDatePicker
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
