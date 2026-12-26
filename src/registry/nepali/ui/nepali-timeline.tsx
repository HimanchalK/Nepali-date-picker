import * as React from "react"
import { cn } from "cn"

import {
  formatBSDate,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  readDate,
  type DateValue,
} from "@/registry/nepali/lib/nepali-relative-time"
import { NepaliDate } from "@/registry/nepali/ui/nepali-display"

// This has no state, so it works in server components.

export interface TimelineItem {
  id: string | number
  title: React.ReactNode
  /** Leave it out for a step with no date yet. */
  date?: DateValue | null
  description?: React.ReactNode
  /** "done" by default. */
  status?: "done" | "current" | "upcoming"
  /** Replaces the dot. */
  icon?: React.ReactNode
}

export interface NepaliTimelineProps
  extends Omit<React.ComponentProps<"ol">, "children"> {
  /** Drawn in the order you give them. */
  items: readonly TimelineItem[]
  /** Writes a heading where a new BS month or year starts. */
  groupBy?: "month" | "year"
  /** date-fns tokens, shown in BS. */
  dateFormat?: string
  /** Write the AD date too, in small print. */
  showGregorian?: boolean
  timeZone?: string
  locale?: NepaliLocale
}

const STATUS = {
  en: { done: "Done", current: "Now", upcoming: "To come" },
  ne: { done: "सम्पन्न", current: "अहिले", upcoming: "आउँदै" },
}

/** What happened when, in BS: the steps of an application or a history. */
export function NepaliTimeline({
  items,
  groupBy,
  dateFormat = "PPP",
  showGregorian = false,
  timeZone,
  locale = "en",
  className,
  ...props
}: NepaliTimelineProps) {
  const groups = items.map(({ date }) =>
    groupBy
      ? formatBSDate(
          readDate(date, timeZone)?.local,
          groupBy === "month" ? "LLLL yyyy" : "yyyy",
          locale
        )
      : ""
  )
  return (
    <ol
      data-slot="nepali-timeline"
      className={cn("w-full", className)}
      {...props}
    >
      {items.map(({ id, title, date, description, status = "done", icon }, i) => {
        const isLast = i === items.length - 1
        const isNew = groups[i] && groups[i] !== groups[i - 1]
        // The line takes the look of the step it leads to.
        const isDashed = !isLast && items[i + 1].status === "upcoming"
        return (
          <li
            key={id}
            aria-current={status === "current" ? "step" : undefined}
            className="relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3"
          >
            {isNew && (
              <p className="col-span-2 pb-3 text-sm font-semibold text-muted-foreground">
                {groups[i]}
              </p>
            )}
            <span aria-hidden className="relative flex justify-center">
              {!isLast && (
                <span
                  className={cn(
                    "absolute top-1 -bottom-1 border-l-2",
                    isDashed ? "border-dashed" : "border-primary/40"
                  )}
                />
              )}
              <span
                className={cn(
                  "relative flex shrink-0 items-center justify-center rounded-full bg-background [&_svg]:size-3.5",
                  icon ? "size-7 border-2" : "mt-1 size-3.5 border-2",
                  status === "upcoming"
                    ? "border-input text-muted-foreground"
                    : "border-primary bg-primary text-primary-foreground",
                  status === "current" && "ring-4 ring-primary/25"
                )}
              >
                {icon}
              </span>
            </span>
            <div
              className={cn(
                "min-w-0 leading-snug",
                icon && "pt-0.5",
                !isLast && "pb-6",
                status === "upcoming" && "text-muted-foreground"
              )}
            >
              <div className="font-medium break-words">
                {title}
                {status !== "done" && (
                  <span
                    className={cn(
                      "ml-2 inline-block rounded-sm px-1.5 py-0.5 align-middle text-xs leading-tight font-medium",
                      status === "current"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    {STATUS[locale][status]}
                  </span>
                )}
              </div>
              {date != null && (
                <p className="text-sm text-muted-foreground">
                  <NepaliDate
                    value={date}
                    dateFormat={dateFormat}
                    showGregorian={showGregorian}
                    timeZone={timeZone}
                    locale={locale}
                  />
                </p>
              )}
              {description && (
                <div className="mt-1 text-sm break-words">{description}</div>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
