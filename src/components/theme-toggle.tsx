"use client"

import * as React from "react"
import { useTheme } from "next-themes"

const subscribe = () => () => {}

/** A light switch on the wall. Up is on, down is dark. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  // The theme is unknown while prerendering; the drawing follows CSS instead.
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const dark = mounted && resolvedTheme === "dark"

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Lights on" : "Lights off"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="flex h-12 w-9 cursor-pointer items-center justify-center rounded-[5px] bg-[#fbf8ee] shadow-[0_1px_0_#fff_inset,0_2px_5px_rgb(9_38_34/0.45)] outline-none focus-visible:ring-3 focus-visible:ring-ring dark:bg-[#d9d5c6]"
    >
      <span className="flex h-8 w-4.5 flex-col items-center justify-between rounded-[3px] border border-black/25 bg-linear-to-b from-[#c9c4b2] to-white py-1 dark:from-white dark:to-[#aaa593]">
        <span className="h-1.5 w-0.5 bg-black/45" />
        <span className="size-1.5 rounded-full border border-black/45" />
      </span>
    </button>
  )
}
