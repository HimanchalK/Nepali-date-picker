"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const pages = [
  { href: "/docs", label: "Get started" },
  { href: "/docs/examples", label: "Examples" },
  { href: "/docs/reference", label: "Reference" },
]

/** Folder tabs along the top of the docs. */
export function DocsNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Docs" className="px-2 sm:px-6">
      <ul className="flex items-end gap-1.5">
        {pages.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="flex h-11 items-center rounded-t-lg bg-dado px-3.5 pt-1 font-bold outline-none hover:h-12 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:h-13 aria-[current=page]:bg-card aria-[current=page]:text-saturday sm:px-6 sm:text-lg"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
