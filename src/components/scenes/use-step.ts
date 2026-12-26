"use client"

import * as React from "react"

const QUERY = "(prefers-reduced-motion: reduce)"

/** True on the server, so that nothing moves until the wish is known. */
export function useReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = matchMedia(QUERY)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => matchMedia(QUERY).matches,
    () => true
  )
}

/**
 * Counts from 0 to the last step, waits there, and then ends or starts again.
 * Without `from` it begins on the last step, which is the finished picture.
 */
export function useStep(
  { steps, ms, hold }: { steps: number; ms: number; hold: number },
  playing: boolean,
  from?: number,
  onEnd?: () => void
) {
  const [step, setStep] = React.useState(from ?? steps - 1)
  React.useEffect(() => {
    if (!playing) return
    const isLast = step >= steps - 1
    const timer = setTimeout(
      () => {
        if (!isLast) setStep(step + 1)
        else if (onEnd) onEnd()
        else setStep(0)
      },
      isLast ? hold : ms
    )
    return () => clearTimeout(timer)
  }, [step, steps, ms, hold, playing, onEnd])
  return step
}
