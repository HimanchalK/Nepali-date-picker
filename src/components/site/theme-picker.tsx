"use client"

import * as React from "react"

import { CopyButton } from "@/components/site/copy-button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { THEME_KEY, THEMES, type ThemeId } from "@/lib/themes"
import { cn } from "@/lib/utils"

const root = () => document.documentElement

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root(), { attributeFilter: ["data-accent"] })
  return () => observer.disconnect()
}

export function useSiteTheme() {
  const id = React.useSyncExternalStore(
    subscribe,
    () => root().dataset.accent,
    () => undefined
  )
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0]
}

function setSiteTheme(id: ThemeId) {
  const apply = () => {
    root().dataset.accent = id
  }
  try {
    localStorage.setItem(THEME_KEY, id)
  } catch {
    // Private windows may refuse. The theme then lasts until the page closes.
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  if (still || !document.startViewTransition) apply()
  else document.startViewTransition(apply)
}

function Swatch({ theme }: { theme: (typeof THEMES)[number] }) {
  return (
    <span
      aria-hidden
      className="relative size-6 shrink-0 overflow-hidden rounded-full"
      style={{ background: theme.primary[0] }}
    >
      <span
        className="absolute inset-x-0 top-0 h-2"
        style={{ background: theme.brand }}
      />
    </span>
  )
}

/** The themes as radio buttons. `name` keeps two groups on a page apart. */
export function ThemeSwatches({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const current = useSiteTheme()
  return (
    <fieldset className={className}>
      <legend className="sr-only">Theme of the site and its fields</legend>
      <div className="flex flex-wrap gap-1">
        {THEMES.map((theme) => (
          <label
            key={theme.id}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-transparent px-2.5 text-sm hover:bg-accent has-checked:border-input has-checked:bg-card has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={name}
              value={theme.id}
              checked={current.id === theme.id}
              onChange={() => setSiteTheme(theme.id)}
              className="sr-only"
            />
            <Swatch theme={theme} />
            <span className="nudge leading-none">{theme.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const css = ({ primary }: (typeof THEMES)[number]) =>
  `:root {\n  --primary: ${primary[0]};\n  --ring: ${primary[0]};\n}\n.dark {\n  --primary: ${primary[1]};\n  --ring: ${primary[1]};\n}`

/** The CSS that gives a project the theme chosen on this site. */
export function ThemeCode({ className }: { className?: string }) {
  const theme = useSiteTheme()
  return (
    <div
      translate="no"
      className={cn(
        "flex items-start rounded-lg border bg-code font-mono text-[0.8125rem] leading-6",
        className
      )}
    >
      <pre className="min-w-0 flex-1 overflow-x-auto px-4 py-3.5">
        <code>{css(theme)}</code>
      </pre>
      <CopyButton text={css(theme)} label="Copy theme" className="m-1.5" />
    </div>
  )
}

export function ThemePicker() {
  const current = useSiteTheme()
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Theme: ${current.name}`}
        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Swatch theme={current} />
        <span className="nudge leading-none max-sm:hidden">Theme</span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label="Theme"
        className="w-[19rem] max-w-[calc(100vw-1.5rem)] overscroll-contain p-3"
      >
        <ThemeSwatches
          name="header-theme"
          className="[&_label]:w-[calc(50%-0.125rem)]"
        />
        <p className="mt-3 mb-2 px-1 text-sm text-muted-foreground">
          Like it? Paste it into your own CSS.
        </p>
        <ThemeCode />
      </PopoverContent>
    </Popover>
  )
}
