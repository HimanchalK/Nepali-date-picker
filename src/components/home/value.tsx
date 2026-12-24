import { cn } from "@/lib/utils"

/** With no-break spaces, so a date stays on one line. */
export const dateCode = (date?: Date) =>
  date
    ? `new\u00a0Date(${date.getFullYear()},\u00a0${date.getMonth()},\u00a0${date.getDate()})`
    : "undefined"

/** What a field hands to the code that uses it. */
export function Value({
  className,
  children,
}: {
  className?: string
  children: string
}) {
  return (
    <p
      className={cn(
        "mt-3 text-sm leading-relaxed text-muted-foreground",
        className
      )}
    >
      Your code gets{" "}
      <code
        translate="no"
        className="font-mono text-[0.8125rem] break-words text-foreground"
      >
        {children}
      </code>
    </p>
  )
}
