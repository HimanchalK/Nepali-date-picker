"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"
import { flushSync } from "react-dom"

import { buttonVariants } from "@/components/ui/button"
import {
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"

const TEXT = {
  en: {
    label: "Steps",
    done: "done",
    back: "Back",
    next: "Next",
    submit: "Submit",
    of: (at: string, all: string) => `Step ${at} of ${all}`,
  },
  ne: {
    label: "चरणहरू",
    done: "पूरा भयो",
    back: "पछाडि",
    next: "अगाडि",
    submit: "पेस गर्नुहोस्",
    of: (at: string, all: string) => `${all} मध्ये चरण ${at}`,
  },
}

export interface NepaliStepsProps
  extends Omit<React.ComponentProps<"nav">, "children"> {
  steps: readonly { label: string }[]
  /** The step it is at, from 0. */
  current: number
  /** Makes the steps before it buttons, to go back. */
  onStepChange?: (step: number) => void
  locale?: NepaliLocale
}

/** १, २, ३: how far along a long form is. */
export function NepaliSteps({
  steps,
  current,
  onStepChange,
  locale = "en",
  className,
  ...props
}: NepaliStepsProps) {
  const text = TEXT[locale]
  const digits = (value: number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  return (
    <nav
      data-slot="nepali-steps"
      aria-label={text.label}
      className={cn("@container w-full", className)}
      {...props}
    >
      <ol className="flex">
        {steps.map(({ label }, i) => {
          const isDone = i < current
          const isCurrent = i === current
          const circle = (
            <span
              aria-hidden
              className={cn(
                "relative z-10 flex size-8 items-center justify-center rounded-full border-2 bg-background text-sm font-semibold transition-colors duration-300 motion-reduce:transition-none",
                isDone && "border-primary bg-primary text-primary-foreground",
                isCurrent && "border-primary text-primary",
                i > current && "border-input text-muted-foreground"
              )}
            >
              {isDone ? <CheckIcon className="size-4" /> : digits(i + 1)}
            </span>
          )
          const name = (
            <>
              {circle}
              <span
                className={cn(
                  // A narrow form names the step it is at, below.
                  "text-sm leading-tight @max-md:sr-only",
                  isCurrent ? "font-semibold" : "text-muted-foreground"
                )}
              >
                {label}
                {isDone && <span className="sr-only">, {text.done}</span>}
              </span>
            </>
          )
          const layout =
            "flex w-full flex-col items-center gap-1.5 px-1 text-center"
          return (
            <li
              key={i}
              aria-current={isCurrent ? "step" : undefined}
              className="relative min-w-0 flex-1"
            >
              {i > 0 && (
                <span
                  aria-hidden
                  className="absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2 bg-border"
                >
                  <span
                    className={cn(
                      "block h-full origin-left bg-primary transition-transform duration-500 ease-out motion-reduce:transition-none",
                      i > current && "scale-x-0"
                    )}
                  />
                </span>
              )}
              {isDone && onStepChange ? (
                <button
                  type="button"
                  onClick={() => onStepChange(i)}
                  className={cn(
                    layout,
                    "rounded-md outline-none hover:[&>span:last-child]:underline focus-visible:ring-2 focus-visible:ring-ring"
                  )}
                >
                  {name}
                </button>
              ) : (
                <div className={layout}>{name}</div>
              )}
            </li>
          )
        })}
      </ol>
      <p aria-hidden className="mt-2.5 text-center text-sm @md:hidden">
        <span className="font-semibold">{steps[current]?.label}</span>
        <span className="text-muted-foreground">
          {" · "}
          {digits(current + 1)}/{digits(steps.length)}
        </span>
      </p>
    </nav>
  )
}

export interface NepaliStepFormProps
  extends Omit<React.ComponentProps<"form">, "children" | "noValidate"> {
  steps: readonly {
    label: string
    /** The fields. They stay in the form, so what is typed is never lost. */
    content: React.ReactNode
  }[]
  /** Called with the step that is gone to, from 0. */
  onStepChange?: (step: number) => void
  /** Text of the last button. */
  submitLabel?: string
  /** Turns the buttons off while the form is being sent. */
  isPending?: boolean
  locale?: NepaliLocale
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/**
 * A long form in steps. "Next" checks the fields of the step with the browser's
 * own rules, such as `required`. Everything is sent at once, at the end.
 */
export function NepaliStepForm({
  steps,
  onStepChange,
  submitLabel,
  isPending = false,
  locale = "en",
  className,
  onSubmit,
  onReset,
  ...props
}: NepaliStepFormProps) {
  const text = TEXT[locale]
  const [current, setCurrent] = React.useState(0)
  const panels = React.useRef<(HTMLElement | null)[]>([])
  const digits = (value: number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const isLast = current === steps.length - 1

  /** Shows a step at once, so that it can be focused. */
  function show(step: number) {
    if (step === current) return
    flushSync(() => setCurrent(step))
    onStepChange?.(step)
  }

  function goTo(step: number) {
    show(step)
    // The buttons may be gone or mean something else. Start at the top.
    panels.current[step]?.focus()
  }

  function firstInvalid(step: number) {
    const fields =
      panels.current[step]?.querySelectorAll<Field>("input, select, textarea")
    return Array.from(fields ?? []).find((field) => !field.validity.valid)
  }

  return (
    <form
      data-slot="nepali-step-form"
      className={cn("w-full space-y-6", className)}
      {...props}
      // The browser would refuse a field of a hidden step without a word.
      noValidate
      onSubmit={(event) => {
        // A form of a dialog inside this one.
        if (event.target !== event.currentTarget) return
        // Up to this step, and all of them at the end.
        for (let step = 0; step <= current; step++) {
          const field = firstInvalid(step)
          if (!field) continue
          event.preventDefault()
          show(step)
          field.reportValidity()
          return
        }
        if (!isLast) {
          event.preventDefault()
          goTo(current + 1)
          return
        }
        if (isPending) return event.preventDefault()
        onSubmit?.(event)
      }}
      onReset={(event) => {
        onReset?.(event)
        if (!event.defaultPrevented) setCurrent(0)
      }}
    >
      <NepaliSteps
        steps={steps}
        current={current}
        onStepChange={isPending ? undefined : goTo}
        locale={locale}
      />
      {steps.map(({ label, content }, i) => (
        <section
          key={i}
          ref={(panel) => {
            panels.current[i] = panel
          }}
          hidden={i !== current}
          tabIndex={-1}
          aria-label={`${text.of(digits(i + 1), digits(steps.length))}: ${label}`}
          className="outline-none"
        >
          {content}
        </section>
      ))}
      <div className="flex justify-between gap-3">
        {current > 0 && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => goTo(current - 1)}
            className={buttonVariants({ variant: "outline" })}
          >
            {text.back}
          </button>
        )}
        <button
          type="submit"
          aria-disabled={isPending}
          className={cn(
            buttonVariants({ variant: "default" }),
            "ml-auto aria-disabled:opacity-50"
          )}
        >
          {isLast ? (submitLabel ?? text.submit) : text.next}
        </button>
      </div>
    </form>
  )
}
