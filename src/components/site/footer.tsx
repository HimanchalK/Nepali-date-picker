import Link from "next/link"

import { GITHUB_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

const link =
  "rounded-sm text-foreground underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"

export function Footer({ className }: { className?: string }) {
  return (
    <footer
      className={cn(
        "flex flex-wrap justify-between gap-x-8 gap-y-2 border-t py-8 text-muted-foreground",
        className
      )}
    >
      <p>
        Made in Nepal by{" "}
        <a href="https://himanchalk.com.np" rel="author" className={link}>
          Himanchal Khatiwada
        </a>
      </p>
      <p>
        Free under the MIT license.{" "}
        <a href={GITHUB_URL} className={link}>
          Source on GitHub
        </a>
        {", "}
        <Link href="/docs/sources" className={link}>
          sources of the data
        </Link>
        {", "}
        <a href={`${GITHUB_URL}/issues`} className={link}>
          report a mistake
        </a>
      </p>
    </footer>
  )
}
