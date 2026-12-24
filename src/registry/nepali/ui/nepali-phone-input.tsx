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

export interface NepaliPhoneInputProps {
  /** Id of the text field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the value and not the text as typed. */
  name?: string
  /** Controls the input: "+9779841234567", or undefined for "no number". */
  value?: string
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
    "aria-invalid": ariaInvalid,
  } = props
  const [internal, setInternal] = React.useState(defaultValue)
  const value = "value" in props ? props.value : internal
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
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(invalid ? message : "")
  }, [invalid, message])

  function finishTyping() {
    setTyping(false)
    if (draft !== null && (!draft.trim() || read(draft))) setDraft(null)
  }

  return (
    <InputGroup className={className}>
      <InputGroupAddon>{localizeDigits("+977", locale)}</InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        id={id}
        inputMode="tel"
        autoComplete="tel"
        className="tabular-nums"
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={invalid || ariaInvalid}
        value={
          isCurrent
            ? draft
            : // The country code stands in front of the field.
              formatPhone(value, { locale, international: true }).slice(5)
        }
        onChange={(e) => {
          setDraft(e.target.value)
          setTyping(true)
          const next = read(e.target.value)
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
