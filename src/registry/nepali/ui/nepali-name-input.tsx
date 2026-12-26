"use client"

import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import {
  createWordList,
  followText,
  suggestWords,
} from "@/registry/nepali/lib/nepali-text"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

/** One name in both scripts. */
export interface NepaliName {
  en: string
  ne: string
}

export interface NepaliNameInputProps {
  /** Controls both fields. */
  value?: NepaliName | null
  defaultValue?: NepaliName
  onValueChange?: (value: NepaliName) => void
  /** Name in a form, which receives the two as `name-en` and `name-ne`. */
  name?: string
  /** Labels of the two fields. */
  labels?: { en: string; ne: string }
  /** Example names, shown while the fields are empty. */
  placeholders?: { en?: string; ne?: string }
  /**
   * More names to know, written in Nepali. Keep the array the same between
   * renders.
   */
  words?: readonly string[]
  /** Browser autofill of the English field. Pass "off" for someone else's name. */
  autoComplete?: string
  required?: boolean
  disabled?: boolean
  /** Language of the labels and hints: English or Nepali. */
  locale?: "en" | "ne"
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const TEXT = {
  en: {
    group: "Name",
    labels: { en: "Name in English", ne: "Name in Nepali" },
    choices: "Nepali spellings",
  },
  ne: {
    group: "नाम",
    labels: { en: "नाम (अङ्ग्रेजीमा)", ne: "नाम (नेपालीमा)" },
    choices: "नेपाली हिज्जे",
  },
}

const EMPTY: NepaliName = { en: "", ne: "" }

const split = (text: string) => text.split(/\s+/).filter(Boolean)

/**
 * A name in English and in Nepali, as on a national ID. Type "Sita Shrestha" and
 * सीता श्रेष्ठ is written beside it. The arrow keys choose another spelling of the
 * word being typed, and words corrected in the Nepali field stay corrected.
 */
export function NepaliNameInput(props: NepaliNameInputProps) {
  const {
    value,
    defaultValue = EMPTY,
    onValueChange,
    name,
    locale = "en",
    labels = TEXT[locale].labels,
    placeholders,
    words,
    autoComplete = "name",
    required,
    disabled,
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const fieldId = React.useId()
  const listId = `${fieldId}-list`
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const pair = ("value" in props ? value : internal) ?? EMPTY
  /** Which word of the English name is being typed, or -1. */
  const [typing, setTyping] = React.useState(-1)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setTyping(-1)
  })

  const wordList = React.useMemo(
    () => (words ? createWordList(words) : undefined),
    [words]
  )

  // Only while the names match word for word is it clear which word to change.
  const english = split(pair.en)
  const nepali = split(pair.ne)
  const word = english.length === nepali.length ? english[typing] : undefined
  const choices =
    word && /^[A-Za-z~\\]+$/.test(word)
      ? suggestWords(word.toLowerCase(), { words: wordList })
      : []
  const listed = choices.length > 1
  const active = choices.indexOf(nepali[typing])

  function change(next: NepaliName) {
    setInternal(next)
    onValueChange?.(next)
  }

  function choose(choice: string) {
    change({
      en: pair.en,
      ne: nepali.map((word, i) => (i === typing ? choice : word)).join(" "),
    })
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (!listed || event.nativeEvent.isComposing) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      const from = active < 0 && step < 0 ? 0 : active
      choose(choices[(from + step + choices.length) % choices.length])
    } else if (event.key === "Escape") {
      // Close the list, and not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      setTyping(-1)
    }
  }

  const label = "text-sm leading-none font-medium"
  return (
    <div
      id={id}
      role="group"
      aria-label={
        ariaLabelledby ? undefined : (ariaLabel ?? TEXT[locale].group)
      }
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      data-slot="nepali-name-input"
      className={cn("grid w-full gap-4 sm:grid-cols-2", className)}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor={`${fieldId}-en`} className={label}>
          {labels.en}
        </label>
        <Input
          ref={inputRef}
          id={`${fieldId}-en`}
          name={name && `${name}-en`}
          lang="en"
          autoComplete={autoComplete}
          autoCapitalize="words"
          autoCorrect="off"
          spellCheck={false}
          placeholder={placeholders?.en}
          required={required}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-autocomplete="list"
          aria-controls={listed ? listId : undefined}
          aria-activedescendant={
            listed && active >= 0 ? `${listId}-${active}` : undefined
          }
          value={pair.en}
          onChange={(event) => {
            const { value: en, selectionStart } = event.currentTarget
            change({
              en,
              ne: followText(pair.ne, pair.en, en, { words: wordList }),
            })
            const before = en.slice(0, selectionStart ?? en.length)
            setTyping(/\S$/.test(before) ? split(before).length - 1 : -1)
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => setTyping(-1)}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor={`${fieldId}-ne`} className={label}>
          {labels.ne}
        </label>
        <div className="relative">
          <NepaliTextInput
            id={`${fieldId}-ne`}
            name={name && `${name}-ne`}
            locale={locale}
            words={words}
            placeholder={placeholders?.ne}
            required={required}
            disabled={disabled}
            aria-invalid={ariaInvalid}
            value={pair.ne}
            onValueChange={(ne) => change({ en: pair.en, ne })}
          />
          {listed && (
            <ul
              id={listId}
              role="listbox"
              aria-label={TEXT[locale].choices}
              lang="ne"
              className="absolute top-full left-0 z-50 mt-1 flex max-w-full flex-wrap gap-0.5 rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
            >
              {choices.map((choice, i) => (
                <li
                  key={choice}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // Keep the focus, and a phone's keyboard, where it is.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(choice)}
                  className="flex min-h-9 cursor-default items-center rounded-sm px-2.5 hover:bg-accent/60 aria-selected:bg-accent aria-selected:font-medium aria-selected:text-accent-foreground"
                >
                  {choice}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
