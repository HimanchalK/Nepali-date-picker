"use client"

import * as React from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  formatPhone,
  localizeDigits,
  parsePhone,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-phone"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliPhoneInputProps {
  /** Id of the text field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the value and not the text as typed. */
  name?: string
  /** Controls the input: "+9779841234567", or undefined for "no number". */
  value?: string | null
  defaultValue?: string
  /** Called with undefined while the text is empty or not a whole number. */
  onValueChange?: (value: string | undefined) => void
  /** Accept landlines too, such as 01-4567890. */
  landline?: boolean
  /** Language of the digits and messages: English or Nepali. */
  locale?: NepaliLocale
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

/**
 * Nepali phone number, typed any way people write it. The text is tidied on
 * blur, and marked invalid if it can't be read.
 */
export function NepaliPhoneInput(props: NepaliPhoneInputProps) {
  const {
    id,
    name,
    defaultValue,
    onValueChange,
    landline,
    locale = "en",
    placeholder = localizeDigits("984-1234567", locale),
    required,
    disabled,
    className,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const [internal, setInternal] = React.useState(defaultValue)
  const given = "value" in props ? props.value : internal
  // Stored numbers may lack the +977. An empty string is no number.
  const value = parsePhone(given ?? "", { landline: true }) ?? undefined
  // Text as typed. Kept after blur only if it can't be read.
  const [draft, setDraft] = React.useState<string | null>(null)
  const [typing, setTyping] = React.useState(false)

  const read = (text: string) => parsePhone(text, { landline }) ?? undefined
  const isCurrent = draft !== null && read(draft) === value
  const invalid = isCurrent && !typing && value === undefined

  const message =
    locale === "ne"
      ? `मान्य ${landline ? "फोन" : "मोबाइल"} नम्बर लेख्नुहोस्`
      : `Enter a valid Nepali ${landline ? "phone" : "mobile"} number.`

  const inputRef = React.useRef<HTMLInputElement>(null)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setDraft(null)
    setTyping(false)
  })
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(invalid ? message : "")
  }, [invalid, message])

  function finishTyping() {
    setTyping(false)
    if (draft !== null && (!draft.trim() || read(draft))) setDraft(null)
  }

  return (
    <InputGroup className={className}>
      <InputGroupAddon>
        {/* Outlined, to show that it is fixed and not part of the text. */}
        <span className="rounded-sm border bg-muted px-1.5 py-0.5 text-xs tabular-nums">
          {localizeDigits("+977", locale)}
        </span>
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        id={id}
        inputMode="tel"
        autoComplete="tel"
        className="tabular-nums"
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-describedby={ariaDescribedby}
        aria-invalid={invalid || ariaInvalid}
        value={
          isCurrent
            ? localizeDigits(draft, locale)
            : // The country code stands in front of the field.
              formatPhone(value, { locale, international: true }).slice(5)
        }
        onChange={(e) => {
          const input = e.target
          const text = localizeDigits(input.value, locale)
          if (text !== input.value) {
            // Writing the digits in Nepali would move the caret to the end.
            const caret = input.selectionStart
            input.value = text
            input.setSelectionRange(caret, caret)
          }
          setDraft(text)
          setTyping(true)
          const next = read(text)
          if (next !== value) {
            setInternal(next)
            onValueChange?.(next)
          }
        }}
        onBlur={finishTyping}
        // Enter submits a form without a blur, so check the text first.
        onKeyDown={(e) => {
          if (e.key === "Enter") finishTyping()
        }}
      />
      {name && (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          disabled={disabled}
        />
      )}
    </InputGroup>
  )
}
