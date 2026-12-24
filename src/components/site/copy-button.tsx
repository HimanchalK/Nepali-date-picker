"use client"

import { CheckIcon, CopyIcon, XIcon } from "lucide-react"

import { useCopy } from "@/components/site/use-copy"
import { cn } from "@/lib/utils"

const ICONS = { idle: CopyIcon, copied: CheckIcon, failed: XIcon }
const MESSAGES = {
  idle: "",
  copied: "Copied",
  failed: "Copying failed. Select the text and copy it.",
}

export function CopyButton({
  text,
  label = "Copy code",
  className,
}: {
  text: string
  label?: string
  className?: string
}) {
  const [status, copy] = useCopy()
  const Icon = ICONS[status]
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => copy(text)}
        className={cn(
          "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <Icon className="size-4" />
      </button>
      <span className="sr-only" aria-live="polite">
        {MESSAGES[status]}
      </span>
    </>
  )
}
