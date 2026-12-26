"use client"

import * as React from "react"
import { cn } from "cn"
import { SearchIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  formatWard,
  type NepaliAddress,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-address"
import { searchAddress } from "@/registry/nepali/lib/nepali-address-search"

const TEXT = {
  en: {
    label: "Search for a place",
    placeholder: { ward: "Birtamod 5", municipality: "Birtamod", district: "Jhapa" },
    empty: "No place found. Try another spelling, or choose below.",
    count: (n: number) => `${n} ${n === 1 ? "place" : "places"} found`,
  },
  ne: {
    label: "ठाउँ खोज्नुहोस्",
    placeholder: { ward: "बिर्तामोड ५", municipality: "बिर्तामोड", district: "झापा" },
    empty: "ठाउँ भेटिएन। अर्को हिज्जे प्रयास गर्नुहोस्, वा तल छान्नुहोस्।",
    count: (n: number) => `${formatWard(n, "ne")} ठाउँ भेटियो`,
  },
}

/** Text field that finds a local level by name and gives its whole address. */
export function NepaliAddressSearch({
  onSelect,
  smallest = "ward",
  locale = "en",
  disabled,
  className,
}: {
  onSelect: (address: NepaliAddress) => void
  smallest?: "district" | "municipality" | "ward"
  locale?: NepaliLocale
  disabled?: boolean
  className?: string
}) {
  const id = React.useId()
  const text = TEXT[locale]
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const matches = React.useMemo(
    () => searchAddress(query, { smallest }),
    [query, smallest]
  )
  const asked = open && query.trim() !== ""
  const listed = asked && matches.length > 0

  function choose(index: number) {
    setQuery("")
    setOpen(false)
    onSelect(matches[index].address)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    // Enter and the arrows belong to an input method while it is composing.
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter" && query.trim()) {
      // Never submits a form half way through a search.
      event.preventDefault()
      if (listed) choose(active)
      else setOpen(true)
    } else if (event.key === "Escape" && asked) {
      // Close the list, and not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (matches.length === 0) return
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      if (open) setActive((active + step + matches.length) % matches.length)
      setOpen(true)
    }
  }

  return (
    <div data-slot="address-search" className={cn("relative", className)}>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          role="combobox"
          aria-label={text.label}
          aria-autocomplete="list"
          aria-expanded={listed}
          aria-controls={listed ? `${id}-list` : undefined}
          aria-activedescendant={listed ? `${id}-${active}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder={text.placeholder[smallest]}
          disabled={disabled}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => setOpen(false)}
        />
      </InputGroup>
      <p role="status" className="sr-only">
        {listed && text.count(matches.length)}
      </p>
      {asked && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md">
          {listed ? (
            <ul id={`${id}-list`} role="listbox" aria-label={text.label}>
              {matches.map(({ address, name, within }, index) => (
                <li
                  key={address.municipality ?? address.district}
                  ref={
                    index === active
                      ? (item) => item?.scrollIntoView?.({ block: "nearest" })
                      : undefined
                  }
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  // Keep the focus in the field.
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActive(index)}
                  onClick={() => choose(index)}
                  className="flex cursor-default flex-col rounded-sm px-2 py-1.5 aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <span className="font-medium">
                    {name[locale]}
                    {address.ward && `-${formatWard(address.ward, locale)}`}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {within[locale]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-2 py-1.5 text-muted-foreground">
              {text.empty}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
