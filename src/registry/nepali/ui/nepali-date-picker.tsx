"use client"

import * as React from "react"
import { cn } from "cn"
import { CalendarIcon, ChevronDownIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { formatBSDate } from "@/registry/nepali/lib/nepali-date"
import {
  NepaliCalendar,
  type NepaliCalendarProps,
} from "@/registry/nepali/ui/nepali-calendar"

/** Any calendar prop (disabled, captionLayout, startMonth...) can be passed. */
type PickerProps<T> = Omit<
  NepaliCalendarProps,
  "mode" | "selected" | "onSelect" | "required" | "className" | "id"
> & {
  /** Id of the trigger button, for a label's `htmlFor`. */
  id?: string
  /** Controls the picker. Pass undefined for "no date". */
  value?: T
  defaultValue?: T
  onValueChange?: (value: T | undefined) => void
  placeholder?: string
  /** date-fns format tokens, shown in BS. */
  dateFormat?: string
  /** Classes for the trigger button. */
  className?: string
  "aria-invalid"?: boolean
}

export type NepaliDatePickerProps = PickerProps<Date>
export type NepaliDateRangePickerProps = PickerProps<DateRange>

/**
 * Controlled when the `value` prop is present at all: with `useState<Date>()`
 * it is undefined until a date is picked, and again after a reset.
 */
function useValue<T>(
  isControlled: boolean,
  value: T | undefined,
  defaultValue: T | undefined,
  onValueChange?: (value: T | undefined) => void
) {
  const [internal, setInternal] = React.useState(defaultValue)
  const setValue = (next: T | undefined) => {
    setInternal(next)
    onValueChange?.(next)
  }
  return [isControlled ? value : internal, setValue] as const
}

export function NepaliDatePicker(props: NepaliDatePickerProps) {
  const {
    id,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = locale === "ne" ? "मिति छान्नुहोस्" : "Pick a date",
    dateFormat = "PPP",
    className,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = useValue(
    "value" in props,
    value,
    defaultValue,
    onValueChange
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        aria-invalid={ariaInvalid}
        disabled={calendarProps.disabled === true}
        data-empty={!date}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-[212px] justify-between text-left font-normal data-[empty=true]:text-muted-foreground",
          className
        )}
      >
        {date ? formatBSDate(date, dateFormat, locale) : placeholder}
        <ChevronDownIcon />
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
        <NepaliCalendar
          defaultMonth={date}
          {...calendarProps}
          locale={locale}
          mode="single"
          selected={date}
          onSelect={(next) => {
            setDate(next)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export function NepaliDateRangePicker(props: NepaliDateRangePickerProps) {
  const {
    id,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = locale === "ne" ? "मिति छान्नुहोस्" : "Pick a date",
    dateFormat = "LLL dd, y",
    className,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const [range, setRange] = useValue(
    "value" in props,
    value,
    defaultValue,
    onValueChange
  )

  return (
    <Popover>
      <PopoverTrigger
        id={id}
        aria-invalid={ariaInvalid}
        disabled={calendarProps.disabled === true}
        data-empty={!range?.from}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-60 justify-start px-2.5 text-left font-normal data-[empty=true]:text-muted-foreground",
          className
        )}
      >
        <CalendarIcon />
        {range?.from
          ? [range.from, range.to]
              .filter((date) => date !== undefined)
              .map((date) => formatBSDate(date, dateFormat, locale))
              .join(" - ")
          : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
        <NepaliCalendar
          defaultMonth={range?.from}
          numberOfMonths={2}
          {...calendarProps}
          locale={locale}
          mode="range"
          selected={range}
          onSelect={setRange}
        />
      </PopoverContent>
    </Popover>
  )
}
