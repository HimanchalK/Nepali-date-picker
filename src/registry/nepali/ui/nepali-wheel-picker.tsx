"use client"

import * as React from "react"
import { cn } from "cn"
import { format, startOfDay } from "date-fns"

import { buttonVariants } from "@/components/ui/button"
import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  BS_MONTHS,
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  fromDevanagariDigits,
  getDaysInBSMonth,
  toDevanagariDigits,
  type BSDate,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliWheelPickerProps {
  id?: string
  /** A form receives the AD date, as yyyy-MM-dd. */
  name?: string
  /** Stops a form from submitting without a date, and removes "Clear". */
  required?: boolean
  /** Controls the picker. Pass undefined for "no date". */
  value?: Date | null
  defaultValue?: Date
  onValueChange?: (value: Date | undefined) => void
  /** First and last date on offer. The wheels turn back to them. */
  min?: Date
  max?: Date
  /** Where the wheels stand before a date is chosen. */
  startAt?: Date
  disabled?: boolean
  locale?: NepaliLocale
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const TEXT = {
  en: {
    label: "Date",
    year: "Year",
    month: "Month",
    day: "Day",
    empty: "Turn the wheels to choose",
    clear: "Clear",
  },
  ne: {
    label: "मिति",
    year: "साल",
    month: "महिना",
    day: "गते",
    empty: "घुमाएर मिति छान्नुहोस्",
    clear: "हटाउनुहोस्",
  },
}

const FIRST_DATE = convertBSToAD({ year: BS_MIN_YEAR, month: 0, day: 1 })!
const LAST_DATE = convertBSToAD({
  year: BS_MAX_YEAR,
  month: 11,
  day: getDaysInBSMonth(BS_MAX_YEAR, 11)!,
})!
const START = convertBSToAD({ year: 2060, month: 0, day: 1 })!

/**
 * Bikram Sambat date on three wheels: year, month and day. Quicker than a
 * calendar for a date of birth, most of all on a phone.
 */
export function NepaliWheelPicker(props: NepaliWheelPickerProps) {
  const {
    id,
    name,
    required,
    value,
    defaultValue,
    onValueChange,
    min = FIRST_DATE,
    max = LAST_DATE,
    startAt,
    disabled,
    locale = "en",
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const text = TEXT[locale]
  const inputRef = React.useRef<HTMLInputElement>(null)
  const groupRef = React.useRef<HTMLDivElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const date = ("value" in props ? value : internal) ?? undefined
  useFormReset(inputRef, () => setInternal(defaultValue))

  const first = startOfDay(min < FIRST_DATE ? FIRST_DATE : min)
  const last = startOfDay(max > LAST_DATE ? LAST_DATE : max)
  const keepWithin = (date: Date) =>
    date < first ? first : date > last ? last : date
  /** Where the wheels stand: at the date, or where they start. */
  const shown = convertADToBS(keepWithin(date ?? startAt ?? START))!

  function setDate(next: Date | undefined) {
    setInternal(next)
    onValueChange?.(next)
  }

  function turn(part: Partial<BSDate>) {
    const { year, month, day } = { ...shown, ...part }
    // Asar can have 32 days and Poush 29. The day stays within the month.
    const days = getDaysInBSMonth(year, month)!
    const next = keepWithin(
      convertBSToAD({ year, month, day: Math.min(day, days) })!
    )
    if (!date || startOfDay(date).getTime() !== next.getTime()) setDate(next)
  }

  const digits = (value: number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const firstYear = convertADToBS(first)!.year
  const lastYear = convertADToBS(last)!.year
  const wheels = [
    {
      key: "year",
      items: range(firstYear, lastYear).map(digits),
      index: shown.year - firstYear,
      onTurn: (index: number) => turn({ year: firstYear + index }),
    },
    {
      key: "month",
      items: BS_MONTHS[locale],
      index: shown.month,
      onTurn: (index: number) => turn({ month: index }),
    },
    {
      key: "day",
      items: range(1, getDaysInBSMonth(shown.year, shown.month)!).map(digits),
      index: shown.day - 1,
      onTurn: (index: number) => turn({ day: index + 1 }),
    },
  ] as const

  return (
    <div
      ref={groupRef}
      id={id}
      data-slot="nepali-wheel-picker"
      role="group"
      aria-label={ariaLabel ?? (ariaLabelledby ? undefined : text.label)}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      className={cn(
        "relative w-full max-w-xs rounded-md border bg-card text-card-foreground",
        ariaInvalid && "border-destructive",
        disabled && "opacity-50",
        className
      )}
    >
      <div className="flex min-h-14 items-center justify-between gap-2 border-b px-3 py-2">
        {date ? (
          <p className="leading-tight font-medium">
            {formatBSDate(date, "PPP", locale)}
            <span className="block text-xs font-normal text-muted-foreground">
              {format(date, "EEEE, d MMMM yyyy")}
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{text.empty}</p>
        )}
        {date && !required && !disabled && (
          <button
            type="button"
            onClick={() => {
              setDate(undefined)
              // The button is about to go. Keep the place of the keyboard.
              groupRef.current
                ?.querySelector<HTMLElement>("[role=listbox]")
                ?.focus()
            }}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "-mr-1.5 h-8 px-2 font-normal text-muted-foreground"
            )}
          >
            {text.clear}
          </button>
        )}
      </div>
      <div className="relative grid grid-cols-[1fr_1.4fr_1fr] px-1.5">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-1.5 top-20 h-10 rounded-md bg-accent"
        />
        {wheels.map(({ key, ...wheel }) => (
          <Wheel
            key={key}
            label={text[key]}
            isChosen={date !== undefined}
            disabled={disabled}
            {...wheel}
          />
        ))}
      </div>
      {/* A real input, only out of sight: browsers skip `required` on hidden ones. */}
      <input
        ref={inputRef}
        aria-hidden
        tabIndex={-1}
        autoComplete="off"
        className="sr-only bottom-0 left-0"
        name={name}
        value={date ? format(date, "yyyy-MM-dd") : ""}
        onChange={() => {}}
        onFocus={() =>
          groupRef.current
            ?.querySelector<HTMLElement>("[role=listbox]")
            ?.focus()
        }
        required={required}
        disabled={disabled}
      />
    </div>
  )
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)

/** Rows in sight. The middle one is chosen. */
const ROWS = 5

/**
 * A list that is scrolled to choose from. The browser does the scrolling, so it
 * turns and stops as people expect on their own phone.
 */
function Wheel({
  label,
  items,
  index,
  isChosen,
  disabled,
  onTurn,
}: {
  label: string
  items: readonly string[]
  index: number
  /** False while there is no date, and the wheel only stands somewhere. */
  isChosen: boolean
  disabled?: boolean
  onTurn: (index: number) => void
}) {
  const id = React.useId()
  const ref = React.useRef<HTMLDivElement>(null)
  /** The index being scrolled to by us. Null when a person scrolls. */
  const goal = React.useRef<number | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const typed = React.useRef({ text: "", at: 0 })
  const rowHeight = () => (ref.current?.clientHeight ?? 0) / ROWS

  /** Rounds the wheel: rows further from the middle lean back and fade. */
  const bend = React.useCallback(() => {
    const wheel = ref.current
    const height = rowHeight()
    if (!wheel || !height) return
    const middle = wheel.scrollTop / height
    const from = Math.max(0, Math.floor(middle) - ROWS)
    for (let i = from; i <= middle + ROWS; i++) {
      const row = wheel.children[i]?.firstElementChild as HTMLElement | null
      if (!row) break
      const away = Math.max(-3, Math.min(3, i - middle))
      row.style.transform = `perspective(20rem) rotateX(${away * -22}deg)`
      row.style.opacity = String(1 - Math.abs(away) * 0.3)
    }
  }, [])

  const place = React.useCallback(
    (behavior: ScrollBehavior) => {
      const wheel = ref.current
      if (!wheel) return
      const top = index * rowHeight()
      if (Math.abs(wheel.scrollTop - top) >= 1) {
        goal.current = index
        const isStill = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)"
        ).matches
        wheel.scrollTo({ top, behavior: isStill ? "instant" : behavior })
      }
      bend()
    },
    [index, bend]
  )

  // The first time at once, and then by turning.
  const isPlaced = React.useRef(false)
  React.useLayoutEffect(() => {
    place(isPlaced.current ? "smooth" : "instant")
    isPlaced.current = true
  }, [place, items.length])

  // It has no height in a closed tab or dialog, and could not be placed there.
  React.useEffect(() => {
    let height = ref.current!.clientHeight
    const observer = new ResizeObserver(() => {
      if (!ref.current || ref.current.clientHeight === height) return
      height = ref.current.clientHeight
      place("instant")
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [place])
  React.useEffect(() => () => clearTimeout(timer.current), [])

  function stop() {
    clearTimeout(timer.current)
    const wheel = ref.current
    const height = rowHeight()
    if (!wheel || !height || disabled) return
    const at = wheel.scrollTop / height
    if (goal.current !== null) {
      // Our own scrolling. It may also have been cut short by a newer one.
      if (Math.abs(at - goal.current) < 0.1) goal.current = null
      return
    }
    choose(Math.round(at))
  }

  function choose(next: number) {
    const to = Math.max(0, Math.min(items.length - 1, next))
    if (to !== index || !isChosen) onTurn(to)
    // Back from between two rows, or if the choice was refused.
    else place("smooth")
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const to = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      PageUp: index - 10,
      PageDown: index + 10,
      Home: 0,
      End: items.length - 1,
      Enter: index,
      " ": index,
    }[event.key]
    if (to !== undefined) {
      event.preventDefault()
      return choose(to)
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault()
      const { previousElementSibling, nextElementSibling } = event.currentTarget
      const other =
        event.key === "ArrowLeft" ? previousElementSibling : nextElementSibling
      if (other?.getAttribute("role") === "listbox") (other as HTMLElement).focus()
      return
    }
    // Typing "2055" goes there, and "ma" goes to Mangsir.
    if (event.key.length !== 1 || event.nativeEvent.isComposing) return
    const { text, at } = typed.current
    const isGoingOn = event.timeStamp - at < 1000
    const find = (start: string) =>
      items.findIndex((item) =>
        fromDevanagariDigits(item).toLowerCase().startsWith(start)
      )
    const key = fromDevanagariDigits(event.key).toLowerCase()
    let start = isGoingOn ? text + key : key
    if (find(start) < 0) start = key
    typed.current = { text: start, at: event.timeStamp }
    const found = find(start)
    if (found >= 0) choose(found)
  }

  const byPerson = () => {
    goal.current = null
  }

  return (
    <div
      ref={ref}
      role="listbox"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled}
      aria-activedescendant={`${id}-${index}`}
      onKeyDown={disabled ? undefined : handleKeyDown}
      onWheel={byPerson}
      onTouchStart={byPerson}
      onPointerDown={byPerson}
      onScroll={() => {
        bend()
        // Safari has no `scrollend` before version 26.
        clearTimeout(timer.current)
        if (!("onscrollend" in window)) timer.current = setTimeout(stop, 150)
      }}
      onScrollEnd={stop}
      className={cn(
        "relative h-50 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-md py-20 outline-none select-none [mask-image:linear-gradient(transparent,#000_35%,#000_65%,transparent)] [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:[mask-image:none] [&::-webkit-scrollbar]:hidden",
        disabled && "overflow-hidden"
      )}
    >
      {items.map((item, i) => (
        <div
          key={item}
          id={`${id}-${i}`}
          role="option"
          aria-selected={isChosen && i === index}
          onClick={disabled ? undefined : () => choose(i)}
          className={cn(
            "flex h-10 snap-center items-center justify-center",
            !disabled && "cursor-pointer"
          )}
        >
          <span
            className={cn(
              "whitespace-nowrap tabular-nums",
              isChosen && i === index ? "font-semibold" : "font-normal"
            )}
          >
            {item}
          </span>
        </div>
      ))}
    </div>
  )
}
