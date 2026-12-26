"use client"

import * as React from "react"
import Link from "next/link"
import { MenuIcon } from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { DOCS, slugify } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"

const link =
  "-mx-3 flex min-h-12 items-center border-t px-3 pt-1 text-lg outline-none transition-colors hover:bg-accent active:bg-accent focus-visible:ring-2 focus-visible:ring-ring"

/** The links of the header, on a phone. In the docs the sidebar does this. */
export function MobileMenu() {
  const [open, setOpen] = React.useState(false)
  const close = () => setOpen(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="press inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:hidden">
        <MenuIcon aria-hidden className="size-5" />
        <span className="sr-only">Menu</span>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto overscroll-contain px-5 pt-4 pb-8">
        <SheetTitle className="flex min-h-9 items-center">Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Pages of the site
        </SheetDescription>
        <nav aria-label="Menu">
          <Link href="/docs" onClick={close} className={link}>
            Get Started
          </Link>
          <Link href="/docs/components" onClick={close} className={link}>
            All Components
          </Link>
          {DOCS.slice(1).map(({ title }) => (
            <Link
              key={title}
              href={`/docs/components#${slugify(title)}`}
              onClick={close}
              className={`${link} pl-7`}
            >
              {title}
            </Link>
          ))}
          <a href={GITHUB_URL} className={link}>
            GitHub
          </a>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
