import { cn } from "@/lib/utils"

/** A patro: a pad of pages under a metal strip, hanging from a nail. */
export function Sheet({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-3 sm:px-8">
      <svg
        aria-hidden
        viewBox="0 0 240 44"
        fill="none"
        className="mx-auto -mb-0.5 block h-11 w-60"
      >
        <path
          d="M20 44 120 9l100 35"
          stroke="var(--foreground)"
          strokeWidth="1.75"
        />
        <circle cx="120" cy="8" r="6" fill="var(--rail)" />
        <circle cx="118" cy="6" r="2" fill="#fff" opacity=".7" />
      </svg>
      <div
        aria-hidden
        className="-mx-1 h-4 rounded-[3px] bg-rail shadow-[inset_0_2px_0_rgb(255_255_255/0.35),inset_0_-2px_0_rgb(0_0_0/0.2)]"
      />
      <div
        className={cn(
          "bg-card text-card-foreground shadow-[0_4px_0_-1px_var(--card),0_5px_0_-1px_var(--border),0_9px_0_-3px_var(--card),0_10px_0_-3px_var(--border),0_26px_36px_-12px_rgb(9_38_34/0.45)]",
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}
