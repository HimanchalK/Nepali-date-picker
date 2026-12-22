"use client"

import * as React from "react"
import { cn } from "cn"
import { CalendarIcon } from "lucide-react"
import { dateMatchModifiers } from "react-day-picker"

import { buttonVariants } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { formatBSDate, parseBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"
import type { NepaliDatePickerProps } from "@/registry/nepali/ui/nepali-date-picker"

export type NepaliDateInputProps = Omit<NepaliDatePickerProps, "dateFormat"> & {
  name?: string
}

/**
 * Date picker with a text field that accepts typed BS dates ("2081-01-15",
 * ASCII or Devanagari digits).
 */
export function NepaliDateInput(props: NepaliDateInputProps) {
  const {
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = locale === "ne" ? "२०८१-०१-१५" : "2081-01-15",
    className,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const { disabled } = calendarProps
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState(defaultValue)
  // What is being typed. Null when not typing: the field then shows the date.
  const [draft, setDraft] = React.useState<string | null>(null)
  const date = "value" in props ? value : internal

  function setDate(next: Date | undefined) {
    setInternal(next)
    onValueChange?.(next)
  }

  function handleType(text: string) {
    setDraft(text)
    if (!text.trim()) return setDate(undefined)
    const typed = parseBSDate(text)
    if (typed && !(disabled && dateMatchModifiers(typed, disabled))) {
      setDate(typed)
    }
  }

  return (
    <InputGroup className={className}>
      <InputGroupInput
        id={id}
        name={name}
        autoComplete="off"
        placeholder={placeholder}
        aria-invalid={ariaInvalid}
        disabled={disabled === true}
        value={draft ?? formatBSDate(date, "yyyy-MM-dd", locale)}
        onChange={(e) => handleType(e.target.value)}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setOpen(true)
          }
        }}
      />
      <InputGroupAddon align="inline-end">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            disabled={disabled === true}
            aria-label={locale === "ne" ? "मिति छान्नुहोस्" : "Select date"}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "size-6 rounded-[calc(var(--radius)-5px)] p-0 shadow-none has-[>svg]:p-0"
            )}
          >
            <CalendarIcon />
          </PopoverTrigger>
          <PopoverContent
            className="w-auto overflow-hidden p-0"
            align="end"
            alignOffset={-8}
            sideOffset={10}
          >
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
      </InputGroupAddon>
    </InputGroup>
  )
}
