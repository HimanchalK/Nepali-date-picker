"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { CheckIcon, RotateCcwIcon, SquareIcon } from "lucide-react"

import { playForm, tidy, type Stage } from "@/components/home/play-form"
import { useReducedMotion } from "@/components/scenes/use-step"
import { useLanguage } from "@/lib/language"
import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import {
  NepaliNameInput,
  type NepaliName,
} from "@/registry/nepali/ui/nepali-name-input"

const FormCalendar = dynamic(
  () =>
    import("@/components/home/form-calendar").then(
      (module) => module.FormCalendar
    ),
  // It starts on today, which is only known in the browser.
  { ssr: false, loading: () => <div className="h-[16.25rem]" /> }
)

interface Values {
  name: NepaliName
  date: Date | "today" | undefined
  address: NepaliAddress
  amount: number | undefined
}

const EMPTY: Values = {
  name: { en: "", ne: "" },
  date: undefined,
  address: {},
  amount: undefined,
}
const FILLED: Values = {
  name: { en: "Sita Shrestha", ne: "सीता श्रेष्ठ" },
  date: "today",
  address: { province: 4, district: 38, municipality: 414, ward: 6 },
  amount: 150000,
}

/**
 * A form of real fields that a pointer fills in once, when it comes into view.
 * It stops, filled in, as soon as someone uses it. With reduced motion it is
 * filled in from the start, and only plays when asked.
 */
export function SelfFillingForm() {
  const reduced = useReducedMotion()
  const { locale, say } = useLanguage()
  const [values, setValues] = React.useState(FILLED)
  const [sent, setSent] = React.useState(false)
  const [playing, setPlaying] = React.useState(false)
  const running = React.useRef<AbortController | null>(null)
  /** Whoever is here before it starts does not want it to start. */
  const touched = React.useRef(false)

  const root = React.useRef<HTMLDivElement>(null)
  const across = React.useRef<HTMLDivElement>(null)
  const pointer = React.useRef<HTMLDivElement>(null)
  const ripple = React.useRef<HTMLSpanElement>(null)
  const caret = React.useRef<HTMLSpanElement>(null)
  const ruler = React.useRef<HTMLSpanElement>(null)

  const getStage = React.useCallback(
    (): Stage => ({
      root: root.current!,
      across: across.current!,
      pointer: pointer.current!,
      ripple: ripple.current!,
      caret: caret.current!,
      ruler: ruler.current!,
    }),
    []
  )

  const play = React.useCallback(async () => {
    touched.current = true
    const controller = new AbortController()
    running.current = controller
    setPlaying(true)
    try {
      await playForm(getStage(), {
        signal: controller.signal,
        still: reduced,
        empty: () => {
          setSent(false)
          setValues(EMPTY)
        },
      })
    } catch {
      // Stopped, or a field is missing. Either way, show the finished form.
      if (root.current) {
        tidy(getStage())
        setSent(false)
        setValues(FILLED)
      }
    }
    if (running.current === controller) running.current = null
    if (across.current) across.current.style.opacity = "0"
    setPlaying(false)
  }, [getStage, reduced])

  const stop = () => {
    touched.current = true
    running.current?.abort()
  }

  /** Whether the press now going on is the one that stopped it. */
  const interrupted = React.useRef(false)

  /** That press met fields that were still inert. Pass it on. */
  const passOn = (event: React.MouseEvent) => {
    if (!interrupted.current) return
    interrupted.current = false
    const field = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("input, select, button")
    if (!field || !event.currentTarget.contains(field)) return
    field.focus()
    if (field instanceof HTMLButtonElement) field.click()
  }

  React.useEffect(() => {
    if (reduced) return
    let timer: ReturnType<typeof setTimeout>
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (!entry.isIntersecting) running.current?.abort()
        else if (!touched.current)
          timer = setTimeout(() => {
            if (!touched.current) play()
          }, 700)
      },
      // On a phone it is below the first screen. Wait until it can be seen.
      { rootMargin: "0px 0px -45% 0px" }
    )
    observer.observe(root.current!)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [reduced, play])

  React.useEffect(() => () => running.current?.abort(), [])

  const set = (change: Partial<Values>) => {
    setSent(false)
    setValues((before) => ({ ...before, ...change }))
  }

  const Icon = playing ? SquareIcon : RotateCcwIcon

  return (
    <div ref={root} lang={locale} className="self-filling relative">
      {/* The bar the form hangs from, a little wider than the form. */}
      <div
        aria-hidden
        className="draw-line absolute -inset-x-3 -top-2 h-2 bg-brand sm:-inset-x-5"
      />
      <form
        data-follows-language
        aria-labelledby="form-title"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
        }}
        className="rounded-b-xl border border-t-0 bg-card px-4 pt-3 pb-4 text-card-foreground shadow-[0_1.25rem_3rem_-1rem_rgb(28_59_102/0.25)] sm:px-6 dark:shadow-none"
      >
        <div className="-mr-2 flex items-center justify-between gap-4">
          <h2 id="form-title" className="text-xl font-semibold">
            {say("Membership Form")}
          </h2>
          <button
            type="button"
            onClick={playing ? stop : play}
            lang="en"
            className="press inline-flex h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon aria-hidden className="size-4" />
            <span className="leading-none">
              {playing ? "Stop" : "Play Again"}
            </span>
          </button>
        </div>
        {/* While it plays the fields are inert, so nothing is read out and no
            keyboard opens. The first touch gives them back. */}
        <div
          onPointerDownCapture={() => {
            interrupted.current = running.current !== null
            stop()
          }}
          onClick={passOn}
          onFocusCapture={() => {
            touched.current = true
          }}
        >
          <Part id="name" item="name-input" title="Name Input" inert={playing}>
            <NepaliNameInput
              locale={locale}
              labels={{ en: say("Full name"), ne: say("In Nepali") }}
              autoComplete="off"
              value={values.name}
              onValueChange={(name) => set({ name })}
              className="min-[22rem]:grid-cols-2"
            />
          </Part>
          <Part id="date" item="calendar" title="Calendar" inert={playing}>
            <div role="group" aria-label={say("Joined on")}>
              <p aria-hidden className="mb-1.5 text-sm font-medium">
                {say("Joined on")}
              </p>
              <FormCalendar
                value={values.date}
                onValueChange={(date) => set({ date })}
              />
            </div>
          </Part>
          <Part
            id="address"
            item="address-picker"
            title="Address Picker"
            inert={playing}
          >
            <p aria-hidden className="mb-2 text-sm font-medium">
              {say("Address")}
            </p>
            <NepaliAddressPicker
              locale={locale}
              search
              aria-label={say("Address")}
              value={values.address}
              onValueChange={(address) => set({ address })}
              className="grid-cols-[1.4fr_1fr] gap-x-3 gap-y-2.5 sm:grid-cols-2 sm:gap-x-4 [&>[data-slot=address-search]]:col-span-2"
            />
          </Part>
          <Part
            id="amount"
            item="amount-input"
            title="Amount Input"
            inert={playing}
          >
            <label
              htmlFor="form-amount"
              className="mb-2 block text-sm leading-snug font-medium"
            >
              {say("Savings")}
            </label>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <NepaliAmountInput
                id="form-amount"
                locale={locale}
                words
                value={values.amount}
                onValueChange={(amount) => set({ amount })}
              />
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="submit"
                  className="press inline-flex h-9 min-w-26 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-4 font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <span
                    key={String(sent)}
                    className="inline-flex items-center gap-1.5 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none starting:translate-y-1 starting:opacity-0"
                  >
                    {sent && <CheckIcon aria-hidden className="size-4" />}
                    <span className="leading-none">
                      {say(sent ? "Sent" : "Send")}
                    </span>
                  </span>
                </button>
                <p
                  aria-hidden
                  className="min-h-5 text-sm text-muted-foreground"
                >
                  {sent && say("Only a demo")}
                </p>
              </div>
            </div>
          </Part>
        </div>
        <p role="status" lang="en" className="sr-only">
          {sent && !playing && "This is a demo. Nothing was sent."}
        </p>
      </form>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[60]"
      >
        <span
          ref={ruler}
          className="invisible absolute top-0 left-0 whitespace-pre"
        />
        <span
          ref={caret}
          hidden
          className="form-caret absolute top-0 left-0 -mt-2.5 h-5 w-0.5 bg-primary"
        />
        <div
          ref={across}
          className="absolute top-0 left-0 opacity-0 transition-opacity duration-300 ease-out motion-reduce:transition-none"
        >
          <div ref={pointer}>
            <Pointer />
            <span
              ref={ripple}
              className="absolute -top-5 -left-5 size-10 rounded-full bg-primary opacity-0"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/** An arrow, or a fingertip where there is no mouse. The tip is at 0, 0. */
function Pointer() {
  return (
    <div className="origin-top-left drop-shadow-md pointer-coarse:origin-center">
      <svg
        viewBox="0 0 24 24"
        className="absolute -top-0.5 -left-0.5 size-7 pointer-coarse:hidden"
      >
        <path
          d="M3 2.2 20 11.4l-7.4 2.1L8.9 20.4z"
          strokeWidth={1.8}
          strokeLinejoin="round"
          className="fill-foreground stroke-background"
        />
      </svg>
      <span className="absolute -top-4 -left-4 hidden size-8 rounded-full border-2 border-background bg-foreground/45 pointer-coarse:block" />
    </div>
  )
}

/** One field, with a link to its page in the corner. */
function Part({
  id,
  item,
  title,
  inert,
  children,
}: {
  id: string
  item: string
  title: string
  inert: boolean
  children: React.ReactNode
}) {
  return (
    <div className="relative pt-2 pb-1.5">
      <div data-part={id} inert={inert}>
        {children}
      </div>
      <Link
        href={`/docs/components/${item}`}
        lang="en"
        className="absolute top-0 -right-1 inline-flex h-9 items-center rounded-sm px-1 text-[0.9375rem] text-primary underline decoration-primary/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"
      >
        {title}
      </Link>
    </div>
  )
}
