import Link from "next/link"

import { Logo } from "@/components/site/logo"
import { ThemePicker } from "@/components/site/theme-picker"
import { ThemeToggle } from "@/components/theme-toggle"
import { GITHUB_URL, SITE_NAME } from "@/lib/site"
import { cn } from "@/lib/utils"

const link =
  "inline-flex h-11 items-center rounded-md px-2.5 text-muted-foreground outline-none hover:text-foreground hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"

export function Header({
  start,
  className,
}: {
  /** Sits before the logo, as the docs menu button does. */
  start?: React.ReactNode
  className?: string
}) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)]">
      <div
        className={cn(
          "flex h-(--header) w-full items-center justify-between gap-2",
          className
        )}
      >
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-md bg-foreground px-4 py-2 text-background outline-none focus:translate-y-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Skip to content
      </a>
      <div className="flex items-center gap-1">
        {start}
        <Link
          href="/"
          className="-ml-1 inline-flex h-11 items-center gap-2.5 rounded-md px-1 text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo className="size-7" />
          <span translate="no" className="nudge leading-none whitespace-nowrap">
            {SITE_NAME}
          </span>
        </Link>
      </div>
      <nav aria-label="Main" className="-mr-2.5 flex items-center">
        <Link href="/docs" className={cn(link, "max-[22rem]:hidden")}>
          <span className="nudge leading-none">Docs</span>
        </Link>
        <Link
          href="/docs/components"
          className={cn(link, "max-md:hidden")}
        >
          <span className="nudge leading-none">Components</span>
        </Link>
        <a href={GITHUB_URL} className={cn(link, "max-sm:hidden")}>
          <span className="nudge leading-none">GitHub</span>
        </a>
        <ThemePicker />
        <ThemeToggle />
      </nav>
      </div>
    </header>
  )
}
