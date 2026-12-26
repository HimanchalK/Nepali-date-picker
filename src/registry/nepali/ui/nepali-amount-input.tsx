"use client"

import * as React from "react"
import { cn } from "cn"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  RUPEE_SIGN,
  amountInWords,
  cleanAmount,
  formatAmount,
  groupDigits,
  parseAmount,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-amount"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliAmountInputProps {
  /** Id of the text field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives a plain number such as "123456.5". */
  name?: string
  /** Controls the input, in rupees. Pass undefined for "no amount". */
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | undefined) => void
  /** Accept paisa, as two decimals. */
  paisa?: boolean
  /** Write the amount in words below the field. */
  words?: boolean
  /** Language of the digits and words: English or Nepali. */
  locale?: NepaliLocale
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

/**
 * Rupee field that groups digits in lakh and crore while you type. Takes digits
 * in either script, and pasted amounts such as "Rs. 1,234/-".
 */
export function NepaliAmountInput(props: NepaliAmountInputProps) {
  const {
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    paisa = true,
    words = false,
    locale = "en",
    placeholder = locale === "ne" ? "०" : "0",
    required,
    disabled,
    className,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const wordsId = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  const amount = ("value" in props ? value : internal) ?? undefined
  // Digits as typed, such as "12." or "12.50". Dropped once they are out of
  // date, and on blur.
  const [draft, setDraft] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setDraft(null)
  })
  const text =
    draft !== null && (parseAmount(draft) ?? undefined) === amount
      ? groupDigits(draft, locale)
      : formatAmount(amount, locale)

  // True after letters are typed into an empty field, as in "Rs. 500".
  const afterLetters = React.useRef(false)

  function handleChange(input: HTMLInputElement, inputType = "") {
    // The letters of "Rs." are dropped one by one. Drop its period with them,
    // or "Rs. 500" would be read as 0.50.
    let typed = afterLetters.current && input.value === "." ? "" : input.value
    let caret = input.selectionStart ?? typed.length
    // Only a comma was deleted, and it would come straight back. Take the digit
    // beside it instead.
    if (
      text[caret] === "," &&
      typed === text.slice(0, caret) + text.slice(caret + 1)
    ) {
      if (inputType === "deleteContentBackward") caret--
      typed = typed.slice(0, caret) + typed.slice(caret + 1)
    }
    const digits = cleanAmount(typed)
    afterLetters.current = typed !== "" && !digits && text === ""

    // Not an amount: put the old text back, with the caret where it was.
    if (digits === null || (!paisa && digits.includes("."))) {
      input.value = text
      const at = Math.max(0, text.length - (typed.length - caret))
      input.setSelectionRange(at, at)
      return
    }

    // Commas move while typing. Keep the caret before the same digits.
    const next = groupDigits(digits, locale)
    const after = typed.slice(caret).replace(/[^\d०-९.]/g, "").length
    let at = next.length
    for (let left = after; left > 0 && at > 0; at--) {
      if (next[at - 1] !== ",") left--
    }
    input.value = next
    input.setSelectionRange(at, at)

    setDraft(digits)
    const parsed = parseAmount(digits) ?? undefined
    if (parsed !== amount) {
      setInternal(parsed)
      onValueChange?.(parsed)
    }
  }

  return (
    <div
      data-slot="amount-input"
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <InputGroup>
        <InputGroupAddon>{RUPEE_SIGN[locale]}</InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          id={id}
          inputMode={paisa ? "decimal" : "numeric"}
          autoComplete="off"
          className="tabular-nums"
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-describedby={cn(words && wordsId, ariaDescribedby) || undefined}
          value={text}
          onChange={(e) =>
            handleChange(
              e.currentTarget,
              (e.nativeEvent as InputEvent).inputType
            )
          }
          onBlur={() => {
            afterLetters.current = false
            setDraft(null)
          }}
        />
        {name && (
          <input
            type="hidden"
            name={name}
            value={amount ?? ""}
            disabled={disabled}
          />
        )}
      </InputGroup>
      {words && (
        <p id={wordsId} className="min-h-5 text-sm text-muted-foreground">
          {amountInWords(amount, locale)}
        </p>
      )}
    </div>
  )
}
