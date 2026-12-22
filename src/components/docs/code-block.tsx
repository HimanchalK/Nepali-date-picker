import { CopyButton } from "@/components/site/copy-button"
import { cn } from "@/lib/utils"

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
        "flex min-w-0 items-start self-start rounded-md bg-[#17215a] text-[#e8edff] dark:bg-[#071d1a]",
        className
      )}
    >
      <pre
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto rounded-md p-4 font-mono text-[0.8125rem] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <code>{code}</code>
      </pre>
      <CopyButton text={code} className="m-2 hover:bg-white/15" />
    </div>
  )
}
