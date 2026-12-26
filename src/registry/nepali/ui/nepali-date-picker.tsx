"use client"

import * as React from "react"
import { cn } from "cn"
import { isSameDay } from "date-fns"
import { ChevronDownIcon } from "lucide-react"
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
import {
  ClearButton,
  POPOVER_CLASS,
  DateLeaf,
  FormValue,
  useValue,
} from "@/registry/nepali/ui/nepali-picker-parts"

/** Any calendar prop (disabled, captionLayout, startMonth...) can be passed. */
type PickerProps<T> = Omit<
  NepaliCalendarProps,
  "mode" | "selected" | "onSelect" | "required" | "className" | "id"
> & {
  /** Id of the trigger button, for a label's `htmlFor`. */
  id?: string
  /**
   * Name in a form, which receives the AD date as "2024-04-27". A range sends
   * two, `name-from` and `name-to`.
   */
  name?: string
  /** Stops a form from submitting without a date, and removes "Clear". */
  required?: boolean
  /** Controls the picker. Pass undefined for "no date". */
  value?: T | null
  defaultValue?: T
  onValueChange?: (value: T | undefined) => void
  placeholder?: string
  /** date-fns format tokens, shown in BS. */
  dateFormat?: string
  /** Classes for the trigger button. */
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export type NepaliDatePickerProps = PickerProps<Date>
export type NepaliDateRangePickerProps = PickerProps<DateRange>

export function NepaliDatePicker(props: NepaliDatePickerProps) {
  const {
    id,
    name,
    required,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = locale === "ne" ? "मिति छान्नुहोस्" : "Pick a date",
    dateFormat = "PPP",
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const valueId = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = useValue(
    "value" in props,
    value,
    defaultValue,
    onValueChange,
    triggerRef
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={triggerRef}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        // A label replaces the text of a button, so read the date after it.
        aria-describedby={cn(valueId, ariaDescribedby)}
        aria-invalid={ariaInvalid}
        disabled={calendarProps.disabled === true}
        data-empty={!date}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-56 justify-start gap-2.5 px-2.5 text-left font-normal has-[>svg]:px-2.5 data-[empty=true]:text-muted-foreground",
          className
        )}
      >
        <DateLeaf date={date} locale={locale} />
        <span id={valueId} className="truncate">
          {date ? formatBSDate(date, dateFormat, locale) : placeholder}
        </span>
        <ChevronDownIcon className="ml-auto text-muted-foreground" />
      </PopoverTrigger>
      <FormValue
        name={name}
        date={date}
        required={required}
        disabled={calendarProps.disabled === true}
        triggerRef={triggerRef}
      />
      <PopoverContent
        aria-label={placeholder}
        className={POPOVER_CLASS}
        align="start"
      >
        <NepaliCalendar
          defaultMonth={date}
          {...calendarProps}
          locale={locale}
          mode="single"
          // Clicking the chosen day again keeps it.
          required
          selected={date}
          onSelect={(next) => {
            if (!date || !isSameDay(date, next)) setDate(next)
            setOpen(false)
          }}
        />
        {date && !required && (
          <ClearButton
            locale={locale}
            onClick={() => {
              setDate(undefined)
              setOpen(false)
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}

const NARROW = "(max-width: 767px)"

/** Whether the window is a phone's. Hiding a month in CSS would trap the arrow keys. */
function useIsNarrow() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia?.(NARROW)
      query?.addEventListener("change", onChange)
      return () => query?.removeEventListener("change", onChange)
    },
    () => window.matchMedia?.(NARROW).matches ?? false,
    () => false
  )
}

export function NepaliDateRangePicker(props: NepaliDateRangePickerProps) {
  const isNarrow = useIsNarrow()
  const {
    id,
    name,
    required,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = locale === "ne" ? "मिति छान्नुहोस्" : "Pick a date",
    dateFormat = "LLL dd, y",
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const valueId = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const [range, setRange] = useValue(
    "value" in props,
    value,
    defaultValue,
    onValueChange,
    triggerRef
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={triggerRef}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        // A label replaces the text of a button, so read the date after it.
        aria-describedby={cn(valueId, ariaDescribedby)}
        aria-invalid={ariaInvalid}
        disabled={calendarProps.disabled === true}
        data-empty={!range?.from}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-72 justify-start gap-2.5 px-2.5 text-left font-normal data-[empty=true]:text-muted-foreground",
          className
        )}
      >
        <DateLeaf date={range?.from} locale={locale} />
        <span id={valueId} className="truncate">
          {range?.from
            ? [range.from, range.to]
                .filter((date) => date !== undefined)
                .map((date) => formatBSDate(date, dateFormat, locale))
                // One day, as after the first click, is written once.
                .filter((text, i, all) => text !== all[i - 1])
                .join(" - ")
            : placeholder}
        </span>
        <ChevronDownIcon className="ml-auto text-muted-foreground" />
      </PopoverTrigger>
      {(["from", "to"] as const).map((end) => (
        <FormValue
          key={end}
          name={name && `${name}-${end}`}
          date={range?.[end]}
          required={required}
          disabled={calendarProps.disabled === true}
          triggerRef={triggerRef}
        />
      ))}
      <PopoverContent
        aria-label={placeholder}
        className={POPOVER_CLASS}
        align="start"
      >
        <NepaliCalendar
          defaultMonth={range?.from}
          {...calendarProps}
          // Phones have room for one month; the arrows still reach the rest.
          numberOfMonths={isNarrow ? 1 : (calendarProps.numberOfMonths ?? 2)}
          locale={locale}
          mode="range"
          required
          selected={range}
          onSelect={setRange}
        />
        {range?.from && !required && (
          <ClearButton
            locale={locale}
            onClick={() => {
              setRange(undefined)
              setOpen(false)
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}
