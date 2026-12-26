import Link from "next/link"

import { Logo } from "@/components/site/logo"
import { MobileMenu } from "@/components/site/mobile-menu"
import { Search } from "@/components/site/search"
import { ThemePicker } from "@/components/site/theme-picker"
import { ThemeToggle } from "@/components/theme-toggle"
import { GITHUB_URL, SITE_NAME } from "@/lib/site"

const link =
  "inline-flex h-11 items-center rounded-md px-2.5 text-muted-foreground outline-none hover:text-foreground hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring max-md:hidden"

/**
 * The line on top of ने runs across the whole page, and everything else sits
 * below it. The line ends 1.55rem from the top. The logo comes first on every
 * page, so that it stays where it is from one page to the next.
 */
export function Header({
  menu,
}: {
  /** The page's own menu button. On a phone it takes the place of the menu. */
  menu?: React.ReactNode
}) {
  return (
    <header className="sticky top-0 z-30 overflow-x-clip bg-sky pt-[env(safe-area-inset-top)]">
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-md bg-foreground px-4 py-2 text-background outline-none focus:translate-y-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Skip to content
      </a>
      <div className="flex h-(--header) w-full items-end justify-between gap-2 px-4 pb-1 sm:px-6">
        <div className="flex items-end">
          <Link
            href="/"
            className="relative -ml-1 inline-flex h-11 items-center rounded-md pr-1.5 pl-[4.4rem] text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo line className="absolute -top-[1.5rem] left-1 size-14" />
            <span translate="no" className="leading-none whitespace-nowrap">
              {SITE_NAME}
            </span>
          </Link>
          {menu && <div className="ml-1 max-md:hidden">{menu}</div>}
        </div>
        <div className="-mr-2.5 flex items-center">
          <nav aria-label="Main" className="mr-1 flex items-center">
            <Link href="/docs" className={link}>
              <span className="leading-none">Docs</span>
            </Link>
            <Link href="/docs/components" className={link}>
              <span className="leading-none">Components</span>
            </Link>
            <a href={GITHUB_URL} className={link}>
              <span className="leading-none">GitHub</span>
            </a>
          </nav>
          <Search />
          <ThemePicker className="max-sm:hidden" />
          <ThemeToggle />
          {menu ? <div className="md:hidden">{menu}</div> : <MobileMenu />}
        </div>
      </div>
    </header>
  )
}
