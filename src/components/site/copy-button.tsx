"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export function CopyButton({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const [status, setStatus] = React.useState<"Copy" | "Copied" | "Copy failed">(
    "Copy"
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus("Copied")
    } catch {
      setStatus("Copy failed")
    }
    setTimeout(() => setStatus("Copy"), 2000)
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "shrink-0 rounded-sm px-3 py-1.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <span aria-live="polite">{status}</span>
    </button>
  )
}
