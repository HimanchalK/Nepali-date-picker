import { codeToHtml } from "shiki"

import { CopyButton } from "@/components/site/copy-button"
import { cn } from "@/lib/utils"

/** Code, highlighted when the page is built. */
export async function CodeBlock({
  code,
  lang = "tsx",
  className,
}: {
  code: string
  lang?: "tsx" | "bash" | "css"
  className?: string
}) {
  const html = await codeToHtml(code, {
    lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: false,
  })
  return (
    <div
      translate="no"
      className={cn(
        "flex min-w-0 items-start rounded-lg border bg-code font-mono text-[0.8125rem] leading-6",
        className
      )}
    >
      <div
        className="min-w-0 flex-1 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:py-3.5 [&_pre]:pr-4 [&_pre]:pl-4 [&_pre]:outline-none [&_pre]:focus-visible:ring-2 [&_pre]:focus-visible:ring-ring"
        // Shiki escapes the code.
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <CopyButton text={code} className="m-1.5 ml-0 shrink-0" />
    </div>
  )
}
