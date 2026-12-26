"use client"

import * as React from "react"
import { cn } from "cn"
import { format } from "date-fns"
import {
  CalendarRangeIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { NepaliLocale } from "@/registry/nepali/lib/nepali-date"
import {
  FIRST_FISCAL_YEAR,
  LAST_FISCAL_YEAR,
  QUARTERS,
  fiscalMonthName,
  formatFiscalPeriod,
  formatFiscalYear,
  getFiscalDate,
  getFiscalPeriod,
  isSamePeriod,
  type FiscalPeriod,
  type FiscalUnit,
} from "@/registry/nepali/lib/nepali-fiscal-year"
import {
  ClearButton,
  POPOVER_CLASS,
  FormValue,
  useValue,
} from "@/registry/nepali/ui/nepali-picker-parts"

export interface NepaliFiscalYearPickerProps {
  /** Id of the trigger button, for a label's `htmlFor`. */
  id?: string
  /** A form receives the AD dates `name-from` and `name-to`. */
  name?: string
  /** Stops a form from submitting without a period, and removes "Clear". */
  required?: boolean
  /** Controls the picker. Pass undefined for "no period". */
  value?: FiscalPeriod | null
  defaultValue?: FiscalPeriod
  onValueChange?: (value: FiscalPeriod | undefined) => void
  /** Smallest period on offer: "year" lists only fiscal years. */
  smallest?: FiscalUnit
  /** Disables the picker, or the periods the function returns true for. */
  disabled?: boolean | ((period: FiscalPeriod) => boolean)
  /** Language of the picker: English or Nepali. */
  locale?: NepaliLocale
  placeholder?: string
  /** Classes for the trigger button. */
  className?: string
  "aria-invalid"?: boolean
}

/** Picks a Nepali fiscal year, or a quarter or month of one. */
export function NepaliFiscalYearPicker(props: NepaliFiscalYearPickerProps) {
  const {
    id,
    name,
    required,
    value,
    defaultValue,
    onValueChange,
    smallest = "month",
    disabled,
    locale = "en",
    placeholder = locale === "ne"
      ? "आर्थिक वर्ष छान्नुहोस्"
      : "Pick a fiscal year",
    className,
    "aria-invalid": ariaInvalid,
  } = props
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const [period, setPeriod] = useValue(
    "value" in props,
    value,
    defaultValue,
    onValueChange,
    triggerRef
  )

  const Panel = smallest === "year" ? YearList : YearSheet
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={triggerRef}
        id={id}
        aria-invalid={ariaInvalid}
        disabled={disabled === true}
        data-empty={!period}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-56 justify-start gap-2.5 px-2.5 text-left font-normal has-[>svg]:px-2.5 data-[empty=true]:text-muted-foreground",
          className
        )}
      >
        <CalendarRangeIcon className="text-muted-foreground" />
        <span className="truncate">
          {period ? formatFiscalPeriod(period, locale) : placeholder}
        </span>
        <ChevronDownIcon className="ml-auto text-muted-foreground" />
      </PopoverTrigger>
      {(["from", "to"] as const).map((end) => (
        <FormValue
          key={end}
          name={name && `${name}-${end}`}
          date={period?.[end]}
          required={required}
          disabled={disabled === true}
          triggerRef={triggerRef}
        />
      ))}
      <PopoverContent
        aria-label={placeholder}
        className={POPOVER_CLASS}
        align="start"
      >
        <Panel
          selected={period}
          months={smallest === "month"}
          locale={locale}
          isDisabled={typeof disabled === "function" ? disabled : undefined}
          onSelect={(next) => {
            if (!period || !isSamePeriod(period, next)) setPeriod(next)
            setOpen(false)
          }}
        />
        {period && !required && (
          <ClearButton
            locale={locale}
            onClick={() => {
              setPeriod(undefined)
              setOpen(false)
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}

interface PanelProps {
  selected?: FiscalPeriod
  months: boolean
  locale: NepaliLocale
  isDisabled?: (period: FiscalPeriod) => boolean
  onSelect: (period: FiscalPeriod) => void
}

/** Today's fiscal date and the year to open on. Rendered only when open. */
function useStart(selected?: FiscalPeriod) {
  const [today] = React.useState(() => getFiscalDate(new Date()))
  const chosen = selected && getFiscalDate(selected.from)
  const start = chosen?.year ?? today?.year ?? LAST_FISCAL_YEAR
  return [today, start] as const
}

/** One fiscal year: the whole of it, its quarters, and their months. */
function YearSheet({ months, ...props }: PanelProps) {
  const { selected, locale } = props
  const [today, start] = useStart(selected)
  const [year, setYear] = React.useState(start)
  const isThisYear = today?.year === year
  const whole = getFiscalPeriod("year", year)!

  return (
    <div className={cn("p-3", months ? "w-80" : "w-60")}>
      <Header
        locale={locale}
        title={formatFiscalPeriod(whole, locale)}
        subtitle={`${format(whole.from, "d MMM yyyy")} - ${format(whole.to, "d MMM yyyy")}`}
        previous={year > FIRST_FISCAL_YEAR ? () => setYear(year - 1) : undefined}
        next={year < LAST_FISCAL_YEAR ? () => setYear(year + 1) : undefined}
      />
      <div className="border-t border-l">
        <PeriodButton
          {...props}
          period={whole}
          label={`${locale === "ne" ? "पूरा वर्ष" : "Whole year"}, ${formatFiscalPeriod(whole, locale)}`}
          className="w-full font-semibold"
        >
          {locale === "ne" ? "पूरा वर्ष" : "Whole year"}
        </PeriodButton>
        {[1, 2, 3, 4].map((quarter) => (
          <div
            key={quarter}
            className={cn("grid", months && "grid-cols-[3.5rem_1fr_1fr_1fr]")}
          >
            <PeriodButton
              {...props}
              period={getFiscalPeriod("quarter", year, quarter)!}
              current={!months && isThisYear && today.quarter === quarter}
              className="font-semibold"
            >
              {QUARTERS[locale][quarter - 1]}
              {!months && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {fiscalMonthName(quarter * 3 - 2, locale)} -{" "}
                  {fiscalMonthName(quarter * 3, locale)}
                </span>
              )}
            </PeriodButton>
            {months &&
              [2, 1, 0].map((back) => {
                const month = quarter * 3 - back
                return (
                  <PeriodButton
                    key={month}
                    {...props}
                    period={getFiscalPeriod("month", year, month)!}
                    current={isThisYear && today.month === month}
                  >
                    {fiscalMonthName(month, locale)}
                  </PeriodButton>
                )
              })}
          </div>
        ))}
      </div>
    </div>
  )
}

const PAGE = 12

/** Fiscal years only, twelve at a time. */
function YearList(props: PanelProps) {
  const { selected, locale } = props
  const [today, start] = useStart(selected)
  // The year to open on sits in the third row, with one row of later years.
  const [first, setFirst] = React.useState(start - PAGE + 4)
  const years = Array.from({ length: PAGE }, (_, i) => first + i).filter(
    (year) => year >= FIRST_FISCAL_YEAR && year <= LAST_FISCAL_YEAR
  )

  return (
    <div className="w-72 p-3">
      <Header
        locale={locale}
        title={locale === "ne" ? "आर्थिक वर्ष" : "Fiscal year"}
        subtitle={`${formatFiscalYear(years[0], locale)} - ${formatFiscalYear(years[years.length - 1], locale)}`}
        previous={
          first > FIRST_FISCAL_YEAR ? () => setFirst(first - PAGE) : undefined
        }
        next={
          first + PAGE <= LAST_FISCAL_YEAR
            ? () => setFirst(first + PAGE)
            : undefined
        }
      />
      <div className="grid grid-cols-3 border-t border-l">
        {years.map((year) => (
          <PeriodButton
            key={year}
            {...props}
            period={getFiscalPeriod("year", year)!}
            current={today?.year === year}
          >
            {formatFiscalYear(year, locale)}
          </PeriodButton>
        ))}
      </div>
    </div>
  )
}

function Header({
  locale,
  title,
  subtitle,
  previous,
  next,
}: {
  locale: NepaliLocale
  title: string
  subtitle: string
  previous?: () => void
  next?: () => void
}) {
  const ne = locale === "ne"
  return (
    <div className="flex items-start justify-between pb-3">
      <div aria-live="polite">
        <p className="text-lg leading-tight font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex gap-1">
        <StepButton label={ne ? "अघिल्लो" : "Previous"} onClick={previous}>
          <ChevronLeftIcon className="size-4" />
        </StepButton>
        <StepButton label={ne ? "अर्को" : "Next"} onClick={next}>
          <ChevronRightIcon className="size-4" />
        </StepButton>
      </div>
    </div>
  )
}

/** Stays focusable at either end, so the keyboard doesn't lose its place. */
function StepButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!onClick}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-md outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-40"
    >
      {children}
    </button>
  )
}

function PeriodButton({
  period,
  label,
  selected,
  current,
  locale,
  isDisabled,
  onSelect,
  className,
  children,
}: Omit<PanelProps, "months"> & {
  period: FiscalPeriod
  /** Spoken name. Defaults to the name of the period. */
  label?: string
  /** Contains today. */
  current?: boolean
  className?: string
  children: React.ReactNode
}) {
  const isSelected = selected !== undefined && isSamePeriod(selected, period)
  return (
    <button
      type="button"
      aria-label={label ?? formatFiscalPeriod(period, locale)}
      aria-pressed={isSelected}
      aria-current={current ? "date" : undefined}
      disabled={isDisabled?.(period)}
      onClick={() => onSelect(period)}
      className={cn(
        "relative h-11 border-r border-b px-1 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:text-muted-foreground disabled:line-through disabled:opacity-60",
        current && "bg-muted",
        isSelected && "font-bold",
        className
      )}
    >
      {isSelected && <PenLoop />}
      {children}
    </button>
  )
}

/** The calendar's pen ring, stretched around a wider cell. */
function PenLoop() {
  return (
    <svg
      viewBox="0 0 46 40"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
      className="pointer-events-none absolute inset-x-1 inset-y-0.5 h-[calc(100%-0.25rem)] w-[calc(100%-0.5rem)] text-primary"
    >
      <path
        d="M36 4C24-1 5 5 3 19c-2 13 12 19 24 17 12-1 18-10 16-19C41 7 28 2 11 9"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
