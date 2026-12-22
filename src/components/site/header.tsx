import Link from "next/link"

import { ThemeToggle } from "@/components/theme-toggle"
import { GITHUB_REPO } from "@/lib/site"

const link =
  "rounded-sm px-2 py-1.5 underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-4 sm:px-8">
      <Link href="/" className={`${link} -ml-2 text-lg font-bold`}>
        Nepali Date Picker
      </Link>
      <nav aria-label="Main" className="-mr-2 flex items-center gap-1 sm:gap-3">
        <Link href="/docs" className={link}>
          Docs
        </Link>
        <a href={`https://github.com/${GITHUB_REPO}`} className={link}>
          GitHub
        </a>
        <ThemeToggle />
      </nav>
    </header>
  )
}
