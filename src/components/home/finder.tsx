"use client"

import * as React from "react"
import Link from "next/link"
import { SearchIcon } from "lucide-react"

import { countResults, NothingFound } from "@/components/site/search"
import { slugify } from "@/lib/docs"
import { searchDocs } from "@/lib/search-docs"

const EXAMPLES = ["birth date", "paisa", "ठेगाना", "naam"]

/** Every component by what it is for, and a field that narrows the list. */
export function Finder() {
  const [query, setQuery] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const asked = query.trim()
  const groups = React.useMemo(
    () =>
      searchDocs(asked)
        .map((group) => ({
          ...group,
          pages: group.pages.filter((page) => page.sample),
        }))
        .filter((group) => group.pages.length > 0),
    [asked]
  )
  const count = groups.reduce((sum, { pages }) => sum + pages.length, 0)

  return (
    <div>
      <div role="search" aria-label="Components">
        <div className="flex items-center gap-3 rounded-xl border-2 border-foreground bg-card pl-4 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/30">
          <SearchIcon aria-hidden className="size-6 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            name="find-component"
            aria-label="Find a component"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Try miti, ठेगाना or salary…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-15 min-w-0 flex-1 bg-transparent pt-1 pr-4 text-xl outline-none placeholder:text-muted-foreground"
          />
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-5">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              lang={/[ऀ-ॿ]/.test(example) ? "ne" : undefined}
              onClick={() => {
                setQuery(example)
                inputRef.current?.focus({ preventScroll: true })
              }}
              className="h-11 cursor-pointer rounded-sm underline decoration-input underline-offset-4 outline-none hover:decoration-current hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {example}
            </button>
          ))}
        </p>
      </div>
      <p role="status" className="sr-only">
        {asked && countResults(count)}
      </p>
      <div className="mt-5">
        {groups.map((group) => (
          <section
            key={group.title}
            aria-labelledby={`find-${slugify(group.title)}`}
            className="grid gap-x-8 gap-y-1 border-t py-5 md:grid-cols-[12rem_minmax(0,1fr)]"
          >
            <h3
              id={`find-${slugify(group.title)}`}
              className="px-3 pt-3 text-xl leading-tight font-semibold md:px-0"
            >
              {group.title}
            </h3>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {group.pages.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="flex min-h-12 items-baseline justify-between gap-4 rounded-lg px-3 pt-3 pb-1.5 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="font-medium">{page.title}</span>
                    <span
                      aria-hidden
                      lang="ne"
                      className="text-lg leading-none whitespace-nowrap text-primary"
                    >
                      {page.sample}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {count === 0 && (
          <div className="border-t py-8">
            <NothingFound query={asked} />
          </div>
        )}
      </div>
    </div>
  )
}
