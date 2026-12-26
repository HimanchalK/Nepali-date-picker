"use client"

import * as React from "react"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import {
  fromDevanagariDigits,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliCodeInputProps {
  id?: string
  /** A form receives the code in English digits. */
  name?: string
  required?: boolean
  /** How many digits. */
  length?: number
  /** Always in English digits, whichever were typed. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called once the last digit is in. */
  onComplete?: (code: string) => void
  /**
   * Adds "Send again". It waits for a promise, and starts counting once it is
   * kept. If it fails, one can try again at once.
   */
  onResend?: () => void | Promise<unknown>
  /** Seconds before the code can be sent again. */
  resendAfter?: number
  disabled?: boolean
  locale?: NepaliLocale
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const TEXT = {
  en: {
    label: (length: string) => `Code of ${length} digits`,
    short: "Enter the whole code.",
    resend: "Send again",
    wait: (time: string) => `Send again in ${time}`,
    sent: "Sent again.",
  },
  ne: {
    label: (length: string) => `${length} अङ्कको कोड`,
    short: "पूरा कोड लेख्नुहोस्।",
    resend: "फेरि पठाउनुहोस्",
    wait: (time: string) => `${time} पछि फेरि पठाउनुहोस्`,
    sent: "फेरि पठाइयो।",
  },
}

/**
 * The code of a text message, typed in English or Nepali digits. It is one real
 * field drawn as boxes, so pasting and the phone's suggestion work.
 */
export function NepaliCodeInput(props: NepaliCodeInputProps) {
  const {
    id,
    name,
    required,
    length = 6,
    value,
    defaultValue = "",
    onValueChange,
    onComplete,
    onResend,
    resendAfter = 60,
    disabled,
    locale = "en",
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const text = TEXT[locale]
  const digits = (value: number | string) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const ref = React.useRef<HTMLInputElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const code = "value" in props ? (value ?? "") : internal
  useFormReset(ref, () => setInternal(defaultValue))

  const isShort = code.length > 0 && code.length < length
  React.useEffect(() => {
    ref.current?.setCustomValidity(isShort ? text.short : "")
  }, [isShort, text])

  function handleChange(input: HTMLInputElement) {
    // Also from a whole message: "Your code is 123456."
    const next = fromDevanagariDigits(input.value)
      .replace(/\D/g, "")
      .slice(0, length)
    if (next === code) return
    setInternal(next)
    onValueChange?.(next)
    if (next.length === length) onComplete?.(next)
  }

  /** The box that the next digit goes into. */
  const at = Math.min(code.length, length - 1)
  const toEnd = (input: HTMLInputElement) =>
    input.setSelectionRange(input.value.length, input.value.length)

  return (
    <div
      data-slot="nepali-code-input"
      className={cn("w-fit max-w-full", className)}
    >
      <div className="group relative">
        <input
          ref={ref}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoCorrect="off"
          spellCheck={false}
          required={required}
          disabled={disabled}
          aria-label={
            ariaLabel ??
            (id || ariaLabelledby ? undefined : text.label(digits(length)))
          }
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          value={code}
          onChange={(event) => handleChange(event.currentTarget)}
          onFocus={(event) => toEnd(event.currentTarget)}
          // Digits are added and taken off at the end, where the boxes show it.
          onSelect={(event) => {
            const input = event.currentTarget
            if (input.selectionStart === input.selectionEnd) toEnd(input)
          }}
          // Clear, but there: browsers don't fill in fields that are hidden.
          className="absolute inset-0 z-10 size-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
        />
        <div
          aria-hidden
          lang={locale}
          className="flex gap-1.5 group-has-disabled:opacity-50 sm:gap-2"
        >
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              className={cn(
                "flex h-12 w-11 min-w-0 shrink items-center justify-center rounded-md border border-input bg-card text-xl font-semibold text-card-foreground tabular-nums transition-colors motion-reduce:transition-none",
                i === at &&
                  "group-focus-within:border-ring group-focus-within:ring-2 group-focus-within:ring-ring",
                ariaInvalid && "border-destructive text-destructive"
              )}
            >
              {code[i] ? (
                digits(code[i])
              ) : i === at ? (
                <span className="hidden h-5 w-px animate-pulse bg-foreground group-focus-within:block" />
              ) : null}
            </span>
          ))}
        </div>
      </div>
      {onResend && (
        <Resend
          text={text}
          digits={digits}
          after={resendAfter}
          disabled={disabled}
          onResend={async () => {
            await onResend()
            setInternal("")
            if (code) onValueChange?.("")
            ref.current?.focus()
          }}
        />
      )}
    </div>
  )
}

function Resend({
  text,
  digits,
  after,
  disabled,
  onResend,
}: {
  text: (typeof TEXT)["en"]
  digits: (value: string) => string
  after: number
  disabled?: boolean
  onResend: () => Promise<void>
}) {
  const [left, setLeft] = React.useState(after)
  /** How many times it was sent. Each starts the clock again. */
  const [sent, setSent] = React.useState(0)
  const [isSending, setSending] = React.useState(false)

  React.useEffect(() => {
    // By the clock: a page in the background is not called every second.
    const end = Date.now() + after * 1000
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(left)
      if (left === 0) clearInterval(timer)
    }, 250)
    return () => clearInterval(timer)
  }, [after, sent])

  async function send() {
    if (left > 0 || isSending) return
    setSending(true)
    try {
      await onResend()
      setLeft(after)
      setSent((sent) => sent + 1)
    } catch {
      // The button stays, to try again. Saying why is up to `onResend`.
    } finally {
      setSending(false)
    }
  }

  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`
  return (
    <div className="mt-3 text-sm">
      <button
        type="button"
        disabled={disabled}
        // Not `disabled`, which would lose the focus of the keyboard.
        aria-disabled={left > 0 || isSending}
        onClick={send}
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "-ml-2 h-9 px-2 tabular-nums aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:font-normal aria-disabled:text-muted-foreground"
        )}
      >
        {left > 0 ? text.wait(digits(time)) : text.resend}
      </button>
      <span role="status" className="sr-only">
        {sent > 0 && left > 0 ? text.sent : ""}
      </span>
    </div>
  )
}
