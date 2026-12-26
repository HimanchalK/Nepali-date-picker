import Link from "next/link"

import { Logo } from "@/components/site/logo"
import { LanguagePicker } from "@/components/site/language-picker"
import { MobileMenu } from "@/components/site/mobile-menu"
import { Search } from "@/components/site/search"
import { ThemePicker } from "@/components/site/theme-picker"
import { ThemeToggle } from "@/components/theme-toggle"
import { GITHUB_URL, SITE_NAME } from "@/lib/site"

const link =
  "press inline-flex h-11 items-center rounded-md px-2.5 text-muted-foreground outline-none hover:bg-card/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:hidden"

/** GitHub's own mark. */
function GitHubMark() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-5 shrink-0 fill-current">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
    </svg>
  )
}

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
      <div className="flex h-(--header) w-full items-end justify-between gap-1 px-4 pb-1 sm:px-6">
        <div className="flex items-end">
          <Link
            href="/"
            className="relative -ml-1 inline-flex h-11 items-center rounded-md pr-1.5 pl-[4.4rem] text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo line className="absolute -top-[1.5rem] left-1 size-14" />
            <span translate="no" className="leading-none whitespace-nowrap max-[24.3rem]:sr-only">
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
            <a
              href={GITHUB_URL}
              aria-label="GitHub"
              title="GitHub"
              className={`${link} w-11 justify-center`}
            >
              <GitHubMark />
            </a>
          </nav>
          <Search />
          <LanguagePicker />
          <ThemePicker className="max-sm:hidden" />
          <ThemeToggle />
          {menu ? <div className="md:hidden">{menu}</div> : <MobileMenu />}
        </div>
      </div>
    </header>
  )
}
