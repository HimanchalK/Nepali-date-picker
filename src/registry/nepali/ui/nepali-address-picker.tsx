"use client"

import * as React from "react"
import { cn } from "cn"

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"
import {
  DISTRICTS,
  MUNICIPALITIES,
  PROVINCES,
  formatWard,
  type NepaliAddress,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-address"
import { openOnClick } from "@/registry/nepali/lib/open-on-click"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
import { NepaliAddressSearch } from "@/registry/nepali/ui/nepali-address-search"

const LEVELS = ["province", "district", "municipality", "ward"] as const

type Level = (typeof LEVELS)[number]

const TEXT: Record<
  NepaliLocale,
  { group: string; labels: Record<Level, string>; placeholder: string }
> = {
  en: {
    group: "Address",
    labels: {
      province: "Province",
      district: "District",
      municipality: "Municipality",
      ward: "Ward",
    },
    placeholder: "Select",
  },
  ne: {
    group: "ठेगाना",
    labels: {
      province: "प्रदेश",
      district: "जिल्ला",
      municipality: "पालिका",
      ward: "वडा",
    },
    placeholder: "छान्नुहोस्",
  },
}

export interface NepaliAddressPickerProps {
  /** Controls the picker. Pass `{}` or undefined for "no address". */
  value?: NepaliAddress | null
  defaultValue?: NepaliAddress
  /** Called on every choice, so the address is incomplete at first. */
  onValueChange?: (value: NepaliAddress) => void
  /** Adds a search field that finds a place by name and fills in the rest. */
  search?: boolean
  /** The last field to show. "district" asks for a province and district. */
  smallest?: Level
  /**
   * Name in a form, which receives the ids as `name-province`,
   * `name-district`, `name-municipality` and `name-ward`.
   */
  name?: string
  /** Stops a form from submitting until every field is filled. */
  required?: boolean
  disabled?: boolean
  /** Language of the picker: English or Nepali. */
  locale?: NepaliLocale
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

/** The choices for a field, given the ones above it. */
function getOptions(level: Level, address: NepaliAddress, locale: NepaliLocale) {
  if (level === "ward") {
    const place = MUNICIPALITIES.find(({ id }) => id === address.municipality)
    return Array.from({ length: place?.wards ?? 0 }, (_, i) => ({
      id: i + 1,
      text: formatWard(i + 1, locale),
    }))
  }

  const options =
    level === "province"
      ? PROVINCES.map(({ id, name }) => ({ id, text: name[locale] }))
      : level === "district"
        ? DISTRICTS.filter(({ province }) => province === address.province).map(
            ({ id, name }) => ({ id, text: name[locale] })
          )
        : MUNICIPALITIES.filter(
            ({ district }) => district === address.district
          ).map(({ id, fullName }) => ({ id, text: fullName[locale] }))
  // Provinces keep their official order. The rest are alphabetical, compared by
  // character so that the server and the browser always agree.
  return level === "province"
    ? options
    : options.sort((a, b) => (a.text < b.text ? -1 : 1))
}

/** Province, district, municipality and ward. Each choice narrows the next. */
export function NepaliAddressPicker(props: NepaliAddressPickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    search,
    smallest = "ward",
    name,
    required,
    disabled,
    locale = "en",
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const fieldId = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  const address = ("value" in props ? value : internal) ?? {}
  const text = TEXT[locale]

  // A reset empties the selects behind React's back, so render new ones.
  const [resets, setResets] = React.useState(0)
  const firstRef = React.useRef<HTMLSelectElement>(null)
  useFormReset(firstRef, () => {
    setInternal(defaultValue)
    setResets((count) => count + 1)
  })

  /** Keeps the choices above a field and drops those below it. */
  function choose(level: Level, choice: string) {
    const next: NepaliAddress = {}
    for (const above of LEVELS.slice(0, LEVELS.indexOf(level))) {
      next[above] = address[above]
    }
    if (choice) next[level] = Number(choice)
    setInternal(next)
    onValueChange?.(next)
  }

  /** Takes a found address. If its ward is still to choose, goes there next. */
  function fill(found: NepaliAddress) {
    setInternal(found)
    onValueChange?.(found)
    if (smallest === "ward" && !found.ward) setGoToWard(true)
  }

  // Once the field is enabled, which takes the new address to be rendered.
  const [goToWard, setGoToWard] = React.useState(false)
  React.useEffect(() => {
    if (!goToWard) return
    document.getElementById(`${fieldId}-ward`)?.focus()
    setGoToWard(false)
  }, [goToWard, fieldId])

  return (
    <div
      id={id}
      role="group"
      aria-label={ariaLabelledby ? undefined : (ariaLabel ?? text.group)}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      data-slot="address-picker"
      className={cn(
        "grid w-full gap-4 sm:grid-cols-2 [&_[data-slot=native-select-wrapper]]:w-full",
        className
      )}
    >
      {search && smallest !== "province" && (
        <NepaliAddressSearch
          onSelect={fill}
          smallest={smallest}
          locale={locale}
          disabled={disabled}
          className="sm:col-span-2"
        />
      )}
      {LEVELS.slice(0, LEVELS.indexOf(smallest) + 1).map((level) => {
        const options = getOptions(level, address, locale)
        return (
          <div key={level} className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor={`${fieldId}-${level}`}
              className="text-sm leading-none font-medium"
            >
              {text.labels[level]}
            </label>
            <NativeSelect
              key={resets}
              ref={level === "province" ? firstRef : undefined}
              id={`${fieldId}-${level}`}
              name={name && `${name}-${level}`}
              value={address[level] ?? ""}
              onChange={(e) => choose(level, e.target.value)}
              required={required}
              disabled={disabled || options.length === 0}
              aria-invalid={ariaInvalid}
              {...openOnClick}
            >
              <NativeSelectOption value="">
                {text.placeholder}
              </NativeSelectOption>
              {options.map((option) => (
                <NativeSelectOption key={option.id} value={option.id}>
                  {option.text}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        )
      })}
    </div>
  )
}
