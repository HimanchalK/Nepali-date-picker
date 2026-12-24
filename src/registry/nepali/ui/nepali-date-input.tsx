"use client"

import * as React from "react"
import { cn } from "cn"
import { isSameDay } from "date-fns"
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
import {
  ClearButton,
  POPOVER_CLASS,
  DateLeaf,
  toFormValue,
} from "@/registry/nepali/ui/nepali-picker-parts"

export type NepaliDateInputProps = Omit<NepaliDatePickerProps, "dateFormat">

/**
 * Date picker with a text field that accepts typed BS dates ("2081-01-15",
 * ASCII or Devanagari digits). Text that is not a valid, enabled date clears the
 * value and marks the field invalid when it loses focus. A form receives the AD
 * date, not the text.
 */
export function NepaliDateInput(props: NepaliDateInputProps) {
  const {
    id,
    name,
    required,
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
  const pickLabel = locale === "ne" ? "मिति छान्नुहोस्" : "Select date"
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

  function finishTyping() {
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
        required={required}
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
        onBlur={finishTyping}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setOpen(true)
          }
          // Enter submits a form without a blur. Check the text first, or the
          // form would send the previous date.
          if (e.key === "Enter") finishTyping()
        }}
      />
      {name && (
        <input
          type="hidden"
          name={name}
          value={toFormValue(date)}
          disabled={disabled === true}
        />
      )}
      <InputGroupAddon align="inline-end">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            disabled={disabled === true}
            aria-label={pickLabel}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "size-7 rounded-sm p-0 shadow-none has-[>svg]:p-0"
            )}
          >
            <DateLeaf date={date} locale={locale} />
          </PopoverTrigger>
          <PopoverContent
            aria-label={pickLabel}
            className={POPOVER_CLASS}
            align="end"
            alignOffset={-8}
            sideOffset={10}
          >
            <NepaliCalendar
              defaultMonth={date}
              {...calendarProps}
              locale={locale}
              mode="single"
              required
              selected={date}
              onSelect={(next) => {
                setDraft(null)
                if (!date || !isSameDay(date, next)) setDate(next)
                setOpen(false)
              }}
            />
            {date && !required && (
              <ClearButton
                locale={locale}
                onClick={() => {
                  setDraft(null)
                  setDate(undefined)
                  setOpen(false)
                }}
              />
            )}
          </PopoverContent>
        </Popover>
      </InputGroupAddon>
    </InputGroup>
  )
}
