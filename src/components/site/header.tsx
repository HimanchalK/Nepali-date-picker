import Link from "next/link"
import { BookOpenIcon, GithubIcon } from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { GITHUB_URL } from "@/lib/site"

const link =
  "inline-flex items-center gap-2 rounded-md px-2.5 py-2 text-lg font-bold outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-3 pt-4 sm:px-8">
      <Link href="/" className={`${link} -ml-2.5 gap-3`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" className="size-9 drop-shadow-sm" />
        <span className="pt-1 leading-none max-sm:sr-only">
          Nepali Date Picker
        </span>
      </Link>
      <div className="flex items-center gap-1 sm:gap-2">
        <nav aria-label="Main" className="flex items-center sm:gap-1">
          <Link href="/docs" className={link}>
            <BookOpenIcon className="size-5" />
            <span className="pt-1 leading-none">Docs</span>
          </Link>
          <a href={GITHUB_URL} className={link}>
            <GithubIcon className="size-5" />
            <span className="pt-1 leading-none">GitHub</span>
          </a>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  )
}
