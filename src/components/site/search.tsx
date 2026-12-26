"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { SearchIcon, XIcon } from "lucide-react"
import { Dialog } from "radix-ui"

import { DOCS_PAGES, type DocsEntry } from "@/lib/docs"
import type { DocsGroup } from "@/lib/search-docs"
import { GITHUB_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

const START = [
  "/docs",
  "/docs/components/date-picker",
  "/docs/components/text-input",
  "/docs/components/address-picker",
  "/docs/components/amount-input",
]

/** Shown before anything is typed. */
const SUGGESTIONS: DocsGroup[] = [
  {
    title: "Good Places to Start",
    pages: START.map((href) => DOCS_PAGES.find((page) => page.href === href)!),
  },
]

const load = () => import("@/lib/search-docs")

const subscribe = () => () => {}
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform)

/** What to say when a search finds nothing. */
export function NothingFound({ query }: { query: string }) {
  return (
    <>
      <p className="font-medium break-words">Nothing matches “{query}”.</p>
      <p className="mt-0.5 text-muted-foreground">
        Try a shorter word, or{" "}
        <a
          href={`${GITHUB_URL}/issues`}
          className="rounded-sm text-foreground underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"
        >
          ask for it on GitHub
        </a>
        .
      </p>
    </>
  )
}

export const countResults = (count: number) =>
  `${count} ${count === 1 ? "result" : "results"}`

/** The button in the header, and the dialog it opens. Ctrl K or ⌘K opens it too. */
export function Search() {
  const [open, setOpen] = React.useState(false)
  const apple = React.useSyncExternalStore(subscribe, isApple, () => false)
  const before = React.useRef<HTMLElement | null>(null)

  function show() {
    before.current = document.activeElement as HTMLElement | null
    setOpen(true)
  }

  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k") return
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey)
        return
      event.preventDefault()
      before.current ??= document.activeElement as HTMLElement | null
      setOpen((isOpen) => !isOpen)
    }
    addEventListener("keydown", handleKeyDown)
    return () => removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onPointerEnter={load}
        onFocus={load}
        onClick={show}
        className="press inline-flex size-11 cursor-pointer items-center justify-center gap-2 rounded-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:w-56 lg:justify-start lg:border lg:border-muted-foreground lg:bg-card lg:pr-2 lg:pl-3 lg:hover:border-foreground"
      >
        <SearchIcon aria-hidden className="size-5 shrink-0 lg:size-4.5" />
        <span className="leading-none max-lg:sr-only">Search…</span>
        <kbd
          aria-hidden
          className="ml-auto rounded border bg-background px-1.5 pt-1 pb-0.5 font-sans text-xs leading-none max-lg:hidden">
          {apple ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0a0f26]/60" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            before.current?.focus()
            before.current = null
          }}
          className="fixed inset-x-3 top-3 z-50 mx-auto flex max-h-[min(36rem,calc(100dvh-1.5rem))] max-w-[41rem] flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl outline-none sm:top-[12dvh] sm:max-h-[min(36rem,76dvh)]"
        >
          <Dialog.Title className="sr-only">Search the docs</Dialog.Title>
          <SearchPanel onDone={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function SearchPanel({ onDone }: { onDone: () => void }) {
  const id = React.useId()
  const router = useRouter()
  const listRef = React.useRef<HTMLDivElement>(null)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const [searchDocs, setSearchDocs] =
    React.useState<typeof import("@/lib/search-docs").searchDocs>()

  React.useEffect(() => {
    let current = true
    load().then((module) => {
      if (current) setSearchDocs(() => module.searchDocs)
    })
    return () => {
      current = false
    }
  }, [])

  const asked = query.trim()
  const groups = React.useMemo(
    () => (asked && searchDocs ? searchDocs(asked) : asked ? [] : SUGGESTIONS),
    [asked, searchDocs]
  )
  const pages = groups.flatMap((group) => group.pages)
  const isEmpty = Boolean(asked && searchDocs && pages.length === 0)

  function move(index: number) {
    setActive(index)
    listRef.current
      ?.querySelectorAll("[role=option]")
      [index]?.scrollIntoView({ block: "nearest" })
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    // Enter and the arrows belong to an input method while it is composing.
    if (event.nativeEvent.isComposing || pages.length === 0) return
    if (event.key === "ArrowDown") move((active + 1) % pages.length)
    else if (event.key === "ArrowUp")
      move((active - 1 + pages.length) % pages.length)
    else if (event.key === "Enter") {
      router.push(pages[active].href)
      onDone()
    } else return
    event.preventDefault()
  }

  return (
    <>
      <div className="flex shrink-0 items-center gap-3 border-b-4 border-brand pr-1.5 pl-4">
        <SearchIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <input
          type="text"
          role="combobox"
          aria-label="Search the docs"
          aria-expanded={pages.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={
            pages.length > 0 ? `${id}-${active}` : undefined
          }
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Try miti, ठेगाना or salary…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            listRef.current?.scrollTo({ top: 0 })
          }}
          onKeyDown={handleKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent pt-1 text-lg outline-none placeholder:text-muted-foreground"
        />
        <Dialog.Close className="press inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          <XIcon aria-hidden className="size-5" />
          <span className="sr-only">Close search</span>
        </Dialog.Close>
      </div>
      <p role="status" className="sr-only">
        {asked && searchDocs ? countResults(pages.length) : ""}
      </p>
      <div
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label="Pages"
        hidden={pages.length === 0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
      >
        {groups.map((group) => (
          <div key={group.title} role="group" aria-label={group.title}>
            <p aria-hidden className="px-3 pt-3 pb-1 text-sm text-muted-foreground">
              {group.title}
            </p>
            {group.pages.map((page) => {
              const index = pages.indexOf(page)
              return (
                <Result
                  key={page.href}
                  id={`${id}-${index}`}
                  page={page}
                  active={index === active}
                  onHover={() => setActive(index)}
                  onDone={onDone}
                />
              )
            })}
          </div>
        ))}
      </div>
      {isEmpty && (
        <div className="px-4 py-6">
          <NothingFound query={asked} />
        </div>
      )}
      <p
        aria-hidden
        className="flex shrink-0 gap-5 border-t px-4 pt-2.5 pb-2 text-sm text-muted-foreground max-sm:hidden pointer-coarse:hidden"
      >
        <span>↑ ↓ to move</span>
        <span>Enter to open</span>
        <span>Esc to close</span>
      </p>
    </>
  )
}

/** A link, so that it can be opened in a new tab. The focus stays in the field. */
function Result({
  id,
  page,
  active,
  onHover,
  onDone,
}: {
  id: string
  page: DocsEntry
  active: boolean
  onHover: () => void
  onDone: () => void
}) {
  return (
    <Link
      id={id}
      href={page.href}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      prefetch={false}
      onMouseMove={active ? undefined : onHover}
      onClick={(event) => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) onDone()
      }}
      className={cn(
        "flex min-h-11 items-center gap-4 rounded-lg px-3 pt-2.5 pb-1.5 outline-none",
        active && "bg-accent shadow-[inset_3px_0_0_var(--primary)]"
      )}
    >
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block font-semibold">{page.title}</span>
        <span className="block text-[0.9375rem] text-muted-foreground">
          {page.description}
        </span>
      </span>
      {page.sample && (
        <span
          aria-hidden
          lang="ne"
          className="shrink-0 whitespace-nowrap text-primary max-sm:hidden"
        >
          {page.sample}
        </span>
      )}
    </Link>
  )
}
