"use client"

import { CheckIcon, CopyIcon, XIcon } from "lucide-react"

import { useCopy } from "@/components/site/use-copy"
import { cn } from "@/lib/utils"

const ICONS = { idle: CopyIcon, copied: CheckIcon, failed: XIcon }
const LABELS = { idle: "Copy", copied: "Copied", failed: "Copy failed" }

/** Small icon button for code. */
export function CopyButton({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const [status, copy] = useCopy()
  const Icon = ICONS[status]
  return (
    <button
      type="button"
      title="Copy"
      onClick={() => copy(text)}
      className={cn(
        "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-primary outline-none hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <Icon className="size-4.5" />
      <span className="sr-only" aria-live="polite">
        {LABELS[status]}
      </span>
    </button>
  )
}
