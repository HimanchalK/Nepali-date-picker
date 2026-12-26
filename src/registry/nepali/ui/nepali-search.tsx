"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  createSearchIndex,
  searchIndex,
  type SearchOption,
} from "@/registry/nepali/lib/nepali-search"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export type { SearchOption }

export interface NepaliSearchProps {
  /** What to choose from. A plain string is both the value and the label. */
  options: readonly (SearchOption | string)[]
  /** Controls the field, with the `value` of an option. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string | undefined) => void
  /** Id of the text field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the value of the chosen option. */
  name?: string
  /** Stops a form from submitting without a choice, and removes "Clear". */
  required?: boolean
  disabled?: boolean
  placeholder?: string
  /** What to say when nothing is found. */
  emptyText?: string
  /** The most options to show at once. The rest are found by typing. */
  limit?: number
  /** Language of the hints: English or Nepali. */
  locale?: "en" | "ne"
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const toNepali = (n: number) =>
  String(n).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])

const TEXT = {
  en: {
    placeholder: "Search in English or Nepali",
    list: "Options",
    empty: "Nothing found. Try another spelling.",
    clear: "Clear",
    count: (n: number) => `${n} found`,
    more: (n: number) => `${n} more. Keep typing to find them.`,
  },
  ne: {
    placeholder: "नेपाली वा अङ्ग्रेजीमा खोज्नुहोस्",
    list: "विकल्पहरू",
    empty: "केही भेटिएन। अर्को हिज्जे प्रयास गर्नुहोस्।",
    clear: "हटाउनुहोस्",
    count: (n: number) => `${toNepali(n)} भेटियो`,
    more: (n: number) => `अझै ${toNepali(n)} छन्। खोज्न टाइप गर्दै जानुहोस्।`,
  },
}

/**
 * Dropdown with a search that reads both scripts: type "shrestha" to find
 * श्रेष्ठ in your own list of students, products or places.
 */
export function NepaliSearch(props: NepaliSearchProps) {
  const {
    options: given,
    value,
    defaultValue,
    onValueChange,
    id,
    name,
    required,
    disabled,
    locale = "en",
    placeholder = TEXT[locale].placeholder,
    emptyText = TEXT[locale].empty,
    limit = 50,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const text = TEXT[locale]
  const listId = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const chosenValue = ("value" in props ? value : internal) ?? undefined
  /** What is typed, or null while the field shows the choice. */
  const [query, setQuery] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  /** The marked option, or -1. */
  const [active, setActive] = React.useState(-1)

  const options = React.useMemo(
    () =>
      given.map((option) =>
        typeof option === "string" ? { value: option, label: option } : option
      ) as SearchOption[],
    [given]
  )
  const index = React.useMemo(() => createSearchIndex(options), [options])
  const found = React.useMemo(
    () => searchIndex(index, query ?? ""),
    [index, query]
  )
  const chosen = options.find((option) => option.value === chosenValue)
  const shown = found.slice(0, limit)
  const listed = open && shown.length > 0
  const activeOption = listed ? shown[active] : undefined

  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    close()
  })

  function close() {
    setOpen(false)
    setQuery(null)
    setActive(-1)
  }

  function openAll() {
    setActive(shown.findIndex((option) => option.value === chosenValue))
    setOpen(true)
  }

  function change(next: string | undefined) {
    if (next === chosenValue) return
    setInternal(next)
    onValueChange?.(next)
  }

  function choose(option: SearchOption) {
    if (option.disabled) return
    change(option.value)
    close()
  }

  /** The next option that can be chosen, going round at the ends. */
  function step(from: number, by: 1 | -1) {
    let next = from < 0 && by < 0 ? shown.length : from
    for (let i = 0; i < shown.length; i++) {
      next = (next + by + shown.length) % shown.length
      if (!shown[next].disabled) return next
    }
    return -1
  }

  function handleType(typed: string) {
    setOpen(true)
    setQuery(typed)
    // Only an emptied field gives up the choice. A half typed word doesn't.
    if (typed === "") change(undefined)
    setActive(
      typed.trim()
        ? searchIndex(index, typed)
            .slice(0, limit)
            .findIndex((option) => !option.disabled)
        : -1
    )
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    // Enter and the arrows belong to an input method while it is composing.
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter" && open) {
      // Never submits a form half way through a search.
      event.preventDefault()
      if (activeOption) choose(activeOption)
      else if (!query?.trim()) close()
    } else if (event.key === "Escape" && open) {
      // Close the list, and not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      close()
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (open) setActive(step(active, event.key === "ArrowDown" ? 1 : -1))
      else openAll()
    }
  }

  function handleBlur() {
    // A label typed in full is a choice. Anything else goes back to the last.
    const typed = query?.trim()
    const same = typed && options.filter(({ label }) => label === typed)
    if (same && same.length === 1) choose(same[0])
    close()
  }

  return (
    <div
      data-slot="nepali-search"
      className={cn("relative w-full", className)}
    >
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          id={id}
          role="combobox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          aria-autocomplete="list"
          aria-expanded={listed}
          aria-controls={listed ? listId : undefined}
          aria-activedescendant={
            activeOption ? `${listId}-${active}` : undefined
          }
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          value={query ?? chosen?.label ?? ""}
          onChange={(event) => handleType(event.target.value)}
          onClick={(event) => {
            if (open) return
            // So that typing starts a new search.
            event.currentTarget.select()
            openAll()
          }}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
        <InputGroupAddon align="inline-end">
          {chosen && !required && !disabled ? (
            <InputGroupButton
              size="icon-xs"
              aria-label={text.clear}
              title={text.clear}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                change(undefined)
                close()
                inputRef.current?.focus()
              }}
            >
              <XIcon aria-hidden />
            </InputGroupButton>
          ) : (
            <ChevronDownIcon aria-hidden className="pointer-events-none" />
          )}
        </InputGroupAddon>
      </InputGroup>
      {name && (
        <input
          type="hidden"
          name={name}
          value={chosen?.value ?? ""}
          disabled={disabled}
        />
      )}
      <p role="status" className="sr-only">
        {open && query?.trim() && listed && text.count(found.length)}
      </p>
      {open && (
        <div
          // Keep the focus in the field, also when the scrollbar is used.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-y-auto overscroll-contain rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md"
        >
          {listed ? (
            <ul id={listId} role="listbox" aria-label={text.list}>
              {shown.map((option, i) => (
                <li
                  key={option.value}
                  ref={
                    i === active
                      ? (item) => item?.scrollIntoView?.({ block: "nearest" })
                      : undefined
                  }
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  aria-checked={option.value === chosenValue}
                  aria-disabled={option.disabled}
                  onMouseMove={() => {
                    if (!option.disabled && i !== active) setActive(i)
                  }}
                  onClick={() => choose(option)}
                  className="flex min-h-9 cursor-default items-center gap-2 rounded-sm px-2 py-1.5 aria-disabled:opacity-50 aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium break-words">
                      {option.label}
                    </span>
                    {option.description && (
                      <span className="block text-xs break-words text-muted-foreground">
                        {option.description}
                      </span>
                    )}
                  </span>
                  {option.value === chosenValue && (
                    <CheckIcon aria-hidden className="size-4 shrink-0" />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-2 py-1.5 text-muted-foreground">
              {emptyText}
            </p>
          )}
          {found.length > shown.length && (
            <p className="px-2 py-1.5 text-xs text-muted-foreground">
              {text.more(found.length - shown.length)}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
