import { CopyButton } from "@/components/site/copy-button"
import { cn } from "@/lib/utils"

/** Code written in a ruled school copy. */
export function CodeBlock({
  code,
  className,
}: {
  code: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "copybook flex min-w-0 items-start overflow-hidden rounded-r-lg rounded-l-[3px] border py-3 pl-12 text-foreground",
        className
      )}
    >
      <pre
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto font-mono text-[0.8125rem] leading-7 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm sm:leading-7"
      >
        <code>{code}</code>
      </pre>
      <CopyButton text={code} className="mx-1.5 -mt-1" />
    </div>
  )
}
