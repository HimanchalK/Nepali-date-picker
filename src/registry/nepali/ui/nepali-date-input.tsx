"use client"

import * as React from "react"
import { cn } from "cn"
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
import {
  DateLeaf,
  type NepaliDatePickerProps,
} from "@/registry/nepali/ui/nepali-date-picker"

export type NepaliDateInputProps = Omit<NepaliDatePickerProps, "dateFormat"> & {
  name?: string
}

/**
 * Date picker with a text field that accepts typed BS dates ("2081-01-15",
 * ASCII or Devanagari digits). Text that is not a valid, enabled date clears the
 * value and marks the field invalid when it loses focus.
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
  // Typed text, kept after blur only if it is not a date. Null shows the date.
  const [draft, setDraft] = React.useState<string | null>(null)
  const [typing, setTyping] = React.useState(false)
  const date = "value" in props ? value : internal
  const invalid = draft !== null && !typing && !date

  // Stops a plain form from submitting the text, as with a native date input.
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(
      !invalid
        ? ""
        : locale === "ne"
          ? "मान्य मिति लेख्नुहोस्"
          : "Enter a valid date."
    )
  }, [invalid, locale])

  function setDate(next: Date | undefined) {
    setInternal(next)
    onValueChange?.(next)
  }

  /** The date in the text, if it is one that can be picked. */
  function read(text: string) {
    const typed = parseBSDate(text)
    if (typed && !(disabled && dateMatchModifiers(typed, disabled))) {
      return typed
    }
  }

  function handleType(text: string) {
    setDraft(text)
    setTyping(true)
    const typed = read(text)
    if (typed || !text.trim()) setDate(typed)
  }

  function handleBlur() {
    if (!typing || draft === null) return
    setTyping(false)
    if (!draft.trim() || read(draft)) return setDraft(null)
    if (date) setDate(undefined)
  }

  return (
    <InputGroup className={className}>
      <InputGroupInput
        ref={inputRef}
        id={id}
        name={name}
        autoComplete="off"
        placeholder={placeholder}
        aria-invalid={invalid || ariaInvalid}
        disabled={disabled === true}
        value={
          draft !== null && (typing || !date)
            ? draft
            : formatBSDate(date, "yyyy-MM-dd", locale)
        }
        onChange={(e) => handleType(e.target.value)}
        onBlur={handleBlur}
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
              "size-7 rounded-sm p-0 shadow-none has-[>svg]:p-0"
            )}
          >
            <DateLeaf date={date} locale={locale} />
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
                setDraft(null)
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
