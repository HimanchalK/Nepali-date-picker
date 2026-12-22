import { cn } from "@/lib/utils"

/** A sheet of paper held to the wall by a metal strip. */
export function Sheet({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-3 sm:px-8">
      <div aria-hidden className="-mx-1 h-3 rounded-[2px] bg-rail" />
      <div
        className={cn("bg-card text-card-foreground shadow-sheet", className)}
      >
        {children}
      </div>
    </div>
  )
}
