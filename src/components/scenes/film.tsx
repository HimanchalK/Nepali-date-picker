"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, PauseIcon, PlayIcon } from "lucide-react"

import { duration, Scene, type SceneName } from "@/components/scenes/scenes"
import { useReducedMotion } from "@/components/scenes/use-step"

const PARTS: { name: SceneName; title: string; text: string }[] = [
  { name: "text-input", title: "Text", text: "Type Nepali by sound, on any keyboard." },
  { name: "date-picker", title: "Dates", text: "Pick a day or a range in Bikram Sambat." },
  { name: "address-picker", title: "Address", text: "Province to ward, step by step or by name." },
  { name: "amount-input", title: "Rupees", text: "Lakh and crore commas, and the words." },
  { name: "phone-input", title: "Phone", text: "Any way people write it, tidied up." },
  { name: "fiscal-year-picker", title: "Fiscal year", text: "Shrawan to Asar, by year, quarter or month." },
]

/** The scenes one after another, with a button for each and one to pause. */
export function Film() {
  const reduced = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  /** Counts restarts, so that choosing the same scene plays it again. */
  const [run, setRun] = React.useState(0)
  /** Null until the button is used: play, unless less motion is wanted. */
  const [choice, setChoice] = React.useState<boolean | null>(null)
  const [visible, setVisible] = React.useState(true)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting)
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  const wanted = choice ?? !reduced
  const playing = wanted && visible
  const isStill = choice === null && reduced
  const part = PARTS[index]

  const show = React.useCallback((next: number) => {
    setIndex(next % PARTS.length)
    setRun((count) => count + 1)
  }, [])
  const showNext = React.useCallback(() => show(index + 1), [show, index])

  return (
    <div ref={ref} className="overflow-hidden rounded-xl border bg-card">
      <Scene
        key={`${run}-${isStill}`}
        wide
        name={part.name}
        playing={playing}
        from={isStill ? undefined : 0}
        onEnd={showNext}
      />
      <div className="flex items-center gap-2 border-t px-3 py-2 sm:px-4">
        <button
          type="button"
          aria-label={wanted ? "Pause" : "Play"}
          title={wanted ? "Pause" : "Play"}
          onClick={() => setChoice(!wanted)}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          {wanted ? (
            <PauseIcon aria-hidden className="size-5" />
          ) : (
            <PlayIcon aria-hidden className="size-5" />
          )}
        </button>
        <p className="nudge min-w-0 flex-1 leading-snug">{part.text}</p>
        <Link
          href={`/docs/components/${part.name}`}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md px-2 font-medium outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="nudge leading-none">
            Docs<span className="sr-only"> for {part.title}</span>
          </span>
          <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      </div>
      <div
        role="group"
        aria-label="Scenes"
        className="grid grid-cols-3 border-t sm:grid-cols-6"
      >
        {PARTS.map(({ name, title }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === index}
            onClick={() => show(i)}
            className="relative h-12 cursor-pointer text-[0.9375rem] text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:font-medium aria-pressed:text-foreground"
          >
            <span className="nudge leading-none">{title}</span>
            {i === index && (
              <span
                key={`${run}-${isStill}`}
                aria-hidden
                style={{
                  animationDuration: `${duration(name)}ms`,
                  animationPlayState: playing ? "running" : "paused",
                }}
                className={
                  isStill
                    ? "absolute inset-x-0 top-0 h-1 bg-brand"
                    : "scene-progress absolute inset-x-0 top-0 h-1 origin-left bg-brand"
                }
              />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
