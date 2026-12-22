"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const pages = [
  { href: "/docs", label: "Get started" },
  { href: "/docs/examples", label: "Examples" },
  { href: "/docs/reference", label: "Reference" },
]

export function DocsNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Docs">
      <ul className="flex gap-x-5 gap-y-1 lg:flex-col">
        {pages.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="inline-block rounded-sm py-1 text-lg underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:font-bold aria-[current=page]:text-saturday"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
