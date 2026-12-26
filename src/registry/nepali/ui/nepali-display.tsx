import * as React from "react"
import { cn } from "cn"
import { format as formatGregorian } from "date-fns"

import {
  RUPEE_SIGN,
  formatAmount,
  formatCompactAmount,
} from "@/registry/nepali/lib/nepali-amount"
import {
  formatBSDate,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  readDate,
  type DateValue,
} from "@/registry/nepali/lib/nepali-relative-time"

// These have no state, so they work in server components.

export interface NepaliDateProps
  extends Omit<React.ComponentProps<"time">, "dateTime" | "children"> {
  /**
   * A Date, "2024-04-27", or a timestamp such as "2024-04-27T09:30:00Z", which
   * is shown by Nepal's clock.
   */
  value: DateValue | null | undefined
  /** date-fns format tokens, shown in BS. */
  dateFormat?: string
  locale?: NepaliLocale
  /** Write the AD date after it, in small print. It is always in the tooltip. */
  showGregorian?: boolean
  /** The clock to show a moment by, such as "Asia/Kathmandu". */
  timeZone?: string
  /** Shown when there is no date, or one that BS doesn't cover. */
  fallback?: React.ReactNode
}

/** A date in Bikram Sambat, for tables, cards and text. */
export function NepaliDate({
  value,
  dateFormat = "PPP",
  locale = "en",
  showGregorian = false,
  timeZone,
  fallback = "–",
  className,
  ...props
}: NepaliDateProps) {
  const date = readDate(value, timeZone)
  const text = date && formatBSDate(date.local, dateFormat, locale)
  if (!text) return <>{fallback}</>
  const gregorian = formatGregorian(date.local, "d MMM yyyy")
  return (
    <time
      data-slot="nepali-date"
      dateTime={
        date.isDay || date.local === date.moment
          ? formatGregorian(date.local, "yyyy-MM-dd")
          : date.moment.toISOString()
      }
      title={showGregorian ? undefined : gregorian}
      className={cn("tabular-nums", className)}
      {...props}
    >
      {text}
      {showGregorian && (
        <span className="ml-1.5 text-[0.85em] whitespace-nowrap text-muted-foreground">
          {gregorian}
        </span>
      )}
    </time>
  )
}

export interface NepaliAmountProps
  extends Omit<React.ComponentProps<"data">, "value" | "children"> {
  /** In rupees. */
  value: number | null | undefined
  locale?: NepaliLocale
  /** Write Rs. or रु. before it. Turn it off for counts, or in a column that says so. */
  sign?: boolean
  /** "12.35 lakh" instead of "12,34,567". The whole amount is in the tooltip. */
  compact?: boolean
  /** Always write two decimals, so that a column of amounts lines up. */
  paisa?: boolean
  /** Shown when there is no amount. */
  fallback?: React.ReactNode
}

/** Rupees with lakh and crore commas. */
export function NepaliAmount({
  value,
  locale = "en",
  sign = true,
  compact = false,
  paisa = false,
  fallback = "–",
  className,
  ...props
}: NepaliAmountProps) {
  const whole = formatAmount(value, locale)
  if (!whole) return <>{fallback}</>
  const zero = locale === "ne" ? "०" : "0"
  const text = compact
    ? formatCompactAmount(value, locale)
    : paisa && !whole.includes(".")
      ? `${whole}.${zero}${zero}`
      : whole
  // The minus goes before the sign: -Rs. 500.
  const [minus, digits] = text.startsWith("-") ? ["-", text.slice(1)] : ["", text]
  const prefix = sign ? `${RUPEE_SIGN[locale]} ` : ""
  return (
    <data
      data-slot="nepali-amount"
      value={value!}
      title={compact && text !== whole ? whole : undefined}
      className={cn("whitespace-nowrap tabular-nums", className)}
      {...props}
    >
      {minus + prefix + digits}
    </data>
  )
}
