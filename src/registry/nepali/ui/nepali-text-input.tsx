"use client"

import * as React from "react"
import { cn } from "cn"
import { KeyboardIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { fromRomanizedLayout } from "@/registry/nepali/lib/nepali-layout"
import {
  createWordList,
  suggestWords,
  toNepaliText,
} from "@/registry/nepali/lib/nepali-text"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

type Field = HTMLInputElement | HTMLTextAreaElement
/** Nepali by sound, English letters, or Nepali with one key for each letter. */
type Script = "ne" | "en" | "layout"

const NEXT_SCRIPT = { ne: "en", en: "layout", layout: "ne" } as const

export interface NepaliTextInputProps
  extends Omit<
    React.ComponentProps<"input">,
    "value" | "defaultValue" | "onChange" | "ref" | "type"
  > {
  ref?: React.Ref<Field>
  /** Controls the text. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** A text area with this many lines, instead of a single line. */
  rows?: number
  /** How to type at first. The button in the field switches it. */
  defaultScript?: Script
  /**
   * More words to know, written in Nepali: names from your own data, say. Keep
   * the array the same between renders.
   */
  words?: readonly string[]
  /** Language of the button and hints: English or Nepali. */
  locale?: "en" | "ne"
}

const TEXT = {
  en: {
    choices: "Nepali spellings",
    ne: "Typing Nepali by sound",
    en: "Typing English",
    layout: "Typing with the Romanized keyboard layout",
  },
  ne: {
    choices: "नेपाली हिज्जे",
    ne: "उच्चारणअनुसार नेपाली टाइप",
    en: "अङ्ग्रेजी टाइप",
    layout: "रोमनाइज्ड किबोर्ड लेआउट",
  },
}

/** The romanized word that ends at the caret. */
const wordBefore = (text: string) => /[A-Za-z~\\]+$/.exec(text)?.[0] ?? ""

/**
 * Replaces part of the text as if it were typed, so that Ctrl+Z still works and
 * React hears about it.
 */
function replaceText(field: Field, start: number, end: number, text: string) {
  field.focus()
  field.setSelectionRange(start, end)
  // Deprecated, but nothing else keeps the undo history.
  if (document.execCommand?.("insertText", false, text)) return
  field.setRangeText(text, start, end, "end")
  field.dispatchEvent(new Event("input", { bubbles: true }))
  // React writes the value again, which moves the caret to the end.
  const caret = start + text.length
  queueMicrotask(() => field.setSelectionRange(caret, caret))
}

/**
 * Text field that writes Nepali from an ordinary keyboard: type "mero naam" and
 * get मेरो नाम. Space takes the first suggestion, and the arrow keys the others.
 * Text typed with a Nepali keyboard is left alone.
 */
export function NepaliTextInput(props: NepaliTextInputProps) {
  const {
    ref,
    value,
    defaultValue = "",
    onValueChange,
    rows,
    defaultScript = "ne",
    words,
    locale = "en",
    className,
    disabled,
    readOnly,
    onKeyDown,
    onBlur,
    onSelect,
    onCompositionEnd,
    ...inputProps
  } = props
  const listId = React.useId()
  const fieldRef = React.useRef<Field>(null)
  React.useImperativeHandle(ref, () => fieldRef.current!)
  const [internal, setInternal] = React.useState(defaultValue)
  const text = ("value" in props ? value : internal) ?? ""
  const [script, setScript] = React.useState<Script>(defaultScript)
  /** The word being typed. Empty when there is nothing to choose. */
  const [word, setWord] = React.useState("")
  const [active, setActive] = React.useState(0)
  /** While a choice is being written, which is no typing. */
  const writing = React.useRef(false)
  /** After Escape, until the next space. */
  const asTyped = React.useRef(false)
  useFormReset(fieldRef, () => {
    asTyped.current = false
    setInternal(defaultValue)
    setWord("")
  })

  const wordList = React.useMemo(
    () => (words ? createWordList(words) : undefined),
    [words]
  )
  const choices = React.useMemo(
    () => (/[A-Za-z]/.test(word) ? suggestWords(word, { words: wordList }) : []),
    [word, wordList]
  )
  const listed = choices.length > 0

  function show(next: string) {
    if (next !== word) setActive(0)
    setWord(next)
  }

  function write(field: Field, start: number, end: number, text: string) {
    show("")
    writing.current = true
    replaceText(field, start, end, text)
    writing.current = false
  }

  /** Writes the word that the sign before the caret has ended. */
  function endWord(field: Field, typed: string) {
    const caret = field.selectionStart ?? field.value.length
    const before = field.value.slice(0, caret - typed.length)
    const ended = word && wordBefore(before)
    const written = toNepaliText(typed)
    if (!ended && written === typed) return false
    const choice = ended ? (choices[active] ?? ended) : ""
    write(field, before.length - ended.length, caret, choice + written)
    return true
  }

  /** Swaps what was just typed for the letters on those keys. */
  function writeLayout(field: Field, typed: string) {
    const caret = field.selectionStart ?? field.value.length
    const written = fromRomanizedLayout(typed)
    if (written === typed || !field.value.slice(0, caret).endsWith(typed))
      return
    write(field, caret - typed.length, caret, written)
  }

  /** Writes a choice over the word before the caret. */
  function choose(choice: string) {
    const field = fieldRef.current!
    const caret = field.selectionStart ?? field.value.length
    const start = caret - wordBefore(field.value.slice(0, caret)).length
    write(field, start, caret, choice)
  }

  function handleChange(event: React.ChangeEvent<Field>) {
    const field = event.currentTarget
    const { data, inputType = "", isComposing } =
      event.nativeEvent as InputEvent
    const caret = field.selectionStart ?? field.value.length
    const before = field.value.slice(0, caret)

    setInternal(field.value)
    onValueChange?.(field.value)
    if (script === "en" || writing.current) return
    if (script === "layout") {
      // Phones, whose keys are not known before they are written.
      if (data && inputType === "insertText" && !isComposing)
        writeLayout(field, data)
      return
    }
    if (asTyped.current) {
      if (/(^|\s)$/.test(before)) asTyped.current = false
      return
    }

    // Something that is no letter was typed, which ends a word.
    const typed = /[^A-Za-z~\\]$/.exec(before)?.[0]
    // Some phone keyboards send it with the word. See `onCompositionEnd`.
    if (typed && isComposing && word) return
    if (typed && inputType === "insertText" && endWord(field, typed)) return
    // While typing, also on phones, whose keyboards compose every word. Not for
    // pasted or undone text.
    show(
      /^(insertText|insertCompositionText|deleteContent)/.test(inputType) &&
        (word || !/^delete/.test(inputType))
        ? wordBefore(before)
        : ""
    )
  }

  function handleKeyDown(event: React.KeyboardEvent<Field>) {
    onKeyDown?.(event as React.KeyboardEvent<HTMLInputElement>)
    if (event.defaultPrevented || event.nativeEvent.isComposing) return
    if (script === "layout" && !readOnly && event.key.length === 1) {
      const { ctrlKey, metaKey, altKey, currentTarget: field, key } = event
      const letter = fromRomanizedLayout(key)
      if (ctrlKey || metaKey || altKey || letter === key) return
      // Before it is typed, so that Ctrl+Z takes back one letter.
      event.preventDefault()
      const end = field.value.length
      write(field, field.selectionStart ?? end, field.selectionEnd ?? end, letter)
      return
    }
    if (!listed) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive((active + step + choices.length) % choices.length)
    } else if (event.key === "Enter") {
      event.preventDefault()
      choose(choices[active])
    } else if (event.key === "Escape") {
      // Keeps the word as typed, for an email or a brand name.
      event.preventDefault()
      event.stopPropagation()
      asTyped.current = true
      show("")
    }
  }

  const control = {
    ...inputProps,
    lang: "ne",
    autoCapitalize: "none",
    autoCorrect: "off",
    autoComplete: inputProps.autoComplete ?? "off",
    spellCheck: false,
    disabled,
    readOnly,
    value: text,
    "aria-autocomplete": "list" as const,
    "aria-controls": listed ? listId : undefined,
    "aria-activedescendant": listed ? `${listId}-${active}` : undefined,
    onChange: handleChange,
    onKeyDown: handleKeyDown,
    onCompositionEnd: (event: React.CompositionEvent<Field>) => {
      onCompositionEnd?.(event as React.CompositionEvent<HTMLInputElement>)
      const field = event.currentTarget
      if (script === "layout") return writeLayout(field, event.data)
      if (script === "en" || !word) return
      const before = field.value.slice(0, field.selectionStart ?? undefined)
      const typed = /[^A-Za-z~\\]$/.exec(before)?.[0]
      if (typed) endWord(field, typed)
    },
    onSelect: (event: React.SyntheticEvent<Field>) => {
      onSelect?.(event as React.SyntheticEvent<HTMLInputElement>)
      // The caret was moved away from the word.
      const { value, selectionStart } = event.currentTarget
      if (word && !value.slice(0, selectionStart ?? 0).endsWith(word)) show("")
    },
    onBlur: (event: React.FocusEvent<Field>) => {
      asTyped.current = false
      if (listed) {
        // Take the choice on the way out, without pulling the focus back.
        const field = event.currentTarget
        const caret = field.selectionStart ?? field.value.length
        const start = field.value.slice(0, caret - word.length)
        const end = field.value.slice(caret)
        const room =
          (inputProps.maxLength ?? Infinity) - start.length - end.length
        const next = start + choices[active].slice(0, room) + end
        setInternal(next)
        onValueChange?.(next)
        show("")
      }
      onBlur?.(event as React.FocusEvent<HTMLInputElement>)
    },
  }

  return (
    <div data-slot="nepali-text-input" className="relative w-full">
      <InputGroup className={className}>
        {rows ? (
          <InputGroupTextarea
            {...(control as React.ComponentProps<"textarea">)}
            ref={fieldRef as React.Ref<HTMLTextAreaElement>}
            rows={rows}
          />
        ) : (
          <InputGroupInput
            {...(control as React.ComponentProps<"input">)}
            ref={fieldRef as React.Ref<HTMLInputElement>}
          />
        )}
        <InputGroupAddon
          align="inline-end"
          className={cn(rows && "self-start pt-2")}
        >
          <InputGroupButton
            aria-label={TEXT[locale][script]}
            title={TEXT[locale][script]}
            disabled={disabled || readOnly}
            // Keep the focus, and a phone's keyboard, where it is.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setScript(NEXT_SCRIPT[script])
              asTyped.current = false
              show("")
            }}
            className={cn(
              "min-w-8",
              script !== "en" && "bg-accent text-accent-foreground"
            )}
          >
            {script === "en" ? "En" : "ने"}
            {script === "layout" && <KeyboardIcon aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {listed && (
        <ul
          id={listId}
          role="listbox"
          aria-label={TEXT[locale].choices}
          lang="ne"
          className="absolute top-full left-0 z-50 mt-1 flex max-w-full flex-wrap gap-0.5 rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
        >
          {choices.map((choice, index) => (
            <li
              key={choice}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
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
  )
}
