"use client"

import * as React from "react"
import { cn } from "cn"
import { isSameDay } from "date-fns"
import { dateMatchModifiers, type DateRange } from "react-day-picker"

import { buttonVariants } from "@/components/ui/button"
import {
  RANGE_PRESETS,
  getPresetRange,
  trimRange,
  type RangePreset,
} from "@/registry/nepali/lib/nepali-date-ranges"
import { useToday } from "@/registry/nepali/lib/use-now"
import {
  NepaliDateRangePicker,
  type NepaliDateRangePickerProps,
} from "@/registry/nepali/ui/nepali-date-picker"
import { useValue } from "@/registry/nepali/ui/nepali-picker-parts"

export type NepaliDateFilterProps = Omit<
  NepaliDateRangePickerProps,
  "shortcuts" | "onValueChange"
> & {
  /** The buttons, in order. */
  presets?: readonly RangePreset[]
  /** Also gives the preset, to save "this month" and not its dates. */
  onValueChange?: (range: DateRange | undefined, preset?: RangePreset) => void
}

const DEFAULT_PRESETS: RangePreset[] = [
  "today",
  "this-month",
  "this-fiscal-year",
]

/**
 * A bar above a list or report: all, today, this month, this fiscal year, or
 * dates of your own. The dates it stands for are always in sight.
 */
export function NepaliDateFilter(props: NepaliDateFilterProps) {
  const {
    presets = DEFAULT_PRESETS,
    value,
    defaultValue,
    onValueChange,
    className,
    "aria-label": ariaLabel,
    ...pickerProps
  } = props
  const { locale = "en", required, disabled, timeZone } = pickerProps
  const ref = React.useRef<HTMLButtonElement>(null)
  const chosenPreset = React.useRef<RangePreset>(undefined)
  const [range, setRange] = useValue(
    "value" in props,
    value,
    defaultValue,
    (next) => onValueChange?.(next, chosenPreset.current),
    ref
  )
  const clock = useToday(timeZone)
  const today = pickerProps.today ?? clock

  function choose(next: DateRange | undefined, preset?: RangePreset) {
    chosenPreset.current = preset
    setRange(next)
  }

  const label = ariaLabel ?? (locale === "ne" ? "मिति अनुसार छान्नुहोस्" : "Filter by date")
  const button = (isOn: boolean) =>
    cn(
      buttonVariants({ variant: isOn ? "default" : "ghost" }),
      "h-8 rounded-sm px-2.5 font-normal shadow-none"
    )
  const isAll = !range?.from

  return (
    <div
      data-slot="nepali-date-filter"
      role="group"
      aria-label={label}
      className={cn("flex w-full flex-wrap items-center gap-2", className)}
    >
      <div className="flex max-w-full flex-wrap gap-0.5 rounded-md border bg-card p-0.5">
        {!required && (
          <button
            type="button"
            aria-pressed={isAll}
            disabled={disabled === true}
            onClick={() => !isAll && choose(undefined)}
            className={button(isAll)}
          >
            {locale === "ne" ? "सबै" : "All"}
          </button>
        )}
        {presets.map((preset, i) => {
          const whole = today && getPresetRange(preset, today)
          const days =
            whole &&
            trimRange(whole, (date) =>
              Boolean(disabled && dateMatchModifiers(date, disabled))
            )
          const isOn = Boolean(
            days &&
              range?.from &&
              range.to &&
              isSameDay(range.from, days.from) &&
              isSameDay(range.to, days.to)
          )
          return (
            <button
              key={preset}
              ref={i === 0 ? ref : undefined}
              type="button"
              aria-pressed={isOn}
              // Before the page is ready there is no today, nor a click.
              disabled={disabled === true || (today !== null && !days)}
              onClick={() => days && !isOn && choose(days, preset)}
              className={button(isOn)}
            >
              {RANGE_PRESETS[preset][locale]}
            </button>
          )
        })}
      </div>
      <NepaliDateRangePicker
        {...pickerProps}
        aria-label={locale === "ne" ? "आफ्नै मिति" : "Own dates"}
        placeholder={
          pickerProps.placeholder ??
          (locale === "ne" ? "आफ्नै मिति" : "Own dates")
        }
        className="h-9 w-auto min-w-44 shrink"
        value={range}
        onValueChange={(next) => choose(next)}
      />
    </div>
  )
}
