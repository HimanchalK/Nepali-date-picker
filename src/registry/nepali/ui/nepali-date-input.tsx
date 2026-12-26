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
import {
  formatBSDate,
  fromDevanagariDigits,
  parseBSDate,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-date"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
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
 * Puts typed digits in the form 2081-01-15: "2081" becomes "2081-", and a month
 * or day that can only have one digit gets its zero. Text it can't follow, such
 * as "15-01-2081", is returned as it is.
 */
function addDashes(text: string): string {
  const match = /^(\d{4})(.*)$/.exec(text.trim())
  if (!match) return text
  const [, year, rest] = match

  // A separator ends a month of one digit. Others are already there.
  const [, month, ended, day] = /^\D*(\d{0,2})(\D*)(\d{0,2})/.exec(rest)!
  if (!month) return `${year}-`
  if (month.length === 1 && month < "2" && !(ended && month === "1")) {
    return `${year}-${month}`
  }
  const lastDay = day.length === 1 && day > "3" ? `0${day}` : day
  return `${year}-${month.padStart(2, "0")}-${lastDay}`
}

/**
 * Date picker with a text field that accepts typed BS dates ("2081-01-15",
 * ASCII or Devanagari digits) and adds the dashes. Text that is not a valid, enabled date clears the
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
    placeholder = locale === "ne" ? "साल-महिना-गते" : "YYYY-MM-DD",
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const { disabled, startMonth, endMonth } = calendarProps
  const pickLabel = locale === "ne" ? "मिति छान्नुहोस्" : "Select date"
  const [open, setOpen] = React.useState(false)
  const [internal, setInternal] = React.useState(defaultValue)
  // Typed text, kept after blur only if it is not a date. Null shows the date.
  const [draft, setDraft] = React.useState<string | null>(null)
  const [typing, setTyping] = React.useState(false)
  const date = ("value" in props ? value : internal) ?? undefined
  const invalid = draft !== null && !typing && !date

  // Stops a plain form from submitting the text, as with a native date input.
  const inputRef = React.useRef<HTMLInputElement>(null)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setDraft(null)
    setTyping(false)
  })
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
    if (!typed) return
    // Nor could the calendar go to a month before or after these.
    if (startMonth && typed < nepaliDateLib.startOfMonth!(startMonth)) return
    if (endMonth && typed > nepaliDateLib.endOfMonth!(endMonth)) return
    if (disabled && dateMatchModifiers(typed, disabled)) return
    return typed
  }

  const shown =
    draft !== null && (typing || !date)
      ? draft
      : formatBSDate(date, "yyyy-MM-dd", locale)

  function handleType(input: HTMLInputElement, inputType = "") {
    const caret = input.selectionStart ?? input.value.length
    const atEnd = caret === input.value.length
    let text = fromDevanagariDigits(input.value)

    // Refuse a typed letter. Pasted text stays, so that it can be corrected.
    if (inputType === "insertText" && /[^\d\s./-]/.test(text)) {
      input.value = shown
      const at = Math.max(0, shown.length - (text.length - caret))
      input.setSelectionRange(at, at)
      return
    }

    // Only at the end, and not while deleting, or a dash could not be removed.
    if (atEnd && !/^(delete|history)/.test(inputType) && /^[\d\s./-]*$/.test(text)) {
      text = addDashes(text)
    }
    if (locale === "ne") text = toDevanagariDigits(text)
    if (text !== input.value) {
      input.value = text
      const at = atEnd ? text.length : caret
      input.setSelectionRange(at, at)
    }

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
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-invalid={invalid || ariaInvalid}
        disabled={disabled === true}
        // The dashes are added, so a phone's number pad is enough.
        inputMode="numeric"
        value={shown}
        onChange={(e) =>
          handleType(e.currentTarget, (e.nativeEvent as InputEvent).inputType)
        }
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
            // The addon focuses the text field when it is clicked, and hears of
            // clicks in here too. The popover would lose the focus and close.
            onClick={(event) => event.stopPropagation()}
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
