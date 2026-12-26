import {
  foldRoman,
  romanSpellings,
} from "@/registry/nepali/lib/nepali-text"

export interface SearchOption {
  /** What your code gets, such as an id. Different for every option. */
  value: string
  /** What is shown and searched, in Nepali or English. */
  label: string
  /** A second line, which is searched too: a class, a code, a district. */
  description?: string
  /** More words to find it by, which are not shown. */
  keywords?: readonly string[]
  disabled?: boolean
}

/** A word reduced to what stays the same however it is spelled. */
interface Term {
  /** In Devanagari, or undefined for a word in English letters. */
  nepali?: string
  /** In English letters, in every likely spelling. */
  roman: string[]
}

export interface SearchIndex<T> {
  option: T
  /** Words of the label. */
  own: Term[]
  /** Words of the description, and keywords. */
  other: Term[]
}

/** Long and short vowels, the three s, b and v, and the ways to write a nasal. */
const foldNepali = (word: string) =>
  word
    .replace(/ी/g, "ि")
    .replace(/ू/g, "ु")
    .replace(/ई/g, "इ")
    .replace(/ऊ/g, "उ")
    .replace(/[शष]/g, "स")
    .replace(/व/g, "ब")
    .replace(/ण(?!्)/g, "न")
    .replace(/[ङञणनम]्(?=[क-घच-झट-ढत-धप-भ])/g, "")
    .replace(/[ँं]/g, "")

const DEVANAGARI = /[ऀ-ॿ]/

function words(text: string): string[] {
  return text
    .normalize("NFC")
    .replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit)))
    .replace(/[\u200c\u200d़~\\]/g, "") // joiners, the dot of ड़, typed signs
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean)
}

const toTerm = (word: string): Term =>
  DEVANAGARI.test(word)
    ? { nepali: foldNepali(word), roman: romanSpellings(word) }
    : { roman: [foldRoman(word)] }

/**
 * A word of the query may be half typed: "de" can become "deepak", which is the
 * same as "dipak", and "lim" can become "limbu", the same as "linbu".
 */
function toQueryTerm(word: string): Term {
  const term = toTerm(word)
  const more = term.roman.flatMap((roman) => [
    roman,
    ...(roman.endsWith("e") ? [roman.slice(0, -1) + "i"] : []),
    ...(roman.endsWith("o")
      ? [roman.slice(0, -1) + "u", roman.slice(0, -1) + "au"]
      : []),
    ...(roman.endsWith("m") ? [roman.slice(0, -1) + "n"] : []),
    ...(roman.endsWith("p") ? [roman.slice(0, -1) + "f"] : []),
  ])
  return { ...term, roman: more }
}

/** Whether a word starts with the term, give or take one letter. */
function almostStartsWith(word: string, term: string) {
  if (term.length < 4) return word.startsWith(term)
  let i = 0
  while (i < term.length && word[i] === term[i]) i++
  return (
    word.startsWith(term.slice(i + 1), i + 1) || // a wrong letter
    word.startsWith(term.slice(i), i + 1) || // a missing one
    word.startsWith(term.slice(i + 1), i) // one too many
  )
}

/** 0 for no match. The more of the word is typed, the higher. */
function compare(word: string, term: string, loose: boolean) {
  if (word === term) return 4
  if (word.startsWith(term)) return 2 + term.length / word.length
  if (term.length > 2 && word.includes(term)) return 1
  return loose && almostStartsWith(word, term) ? 1 : 0
}

function score(terms: Term[], query: Term, loose: boolean) {
  let best = 0
  for (const term of terms) {
    if (term.nepali && query.nepali && !loose) {
      best = Math.max(best, compare(term.nepali, query.nepali, false))
      // त् may become त or त्र. Only the end of a query is ever half typed.
      const open = query.nepali.replace(/[ङञणनम]?्$/, "")
      if (open && open !== query.nepali)
        best = Math.max(best, compare(term.nepali, open, false) && 1)
      continue
    }
    for (const word of term.roman) {
      // The first spelling is the likeliest, so an exact match of it wins.
      for (const typed of query.roman)
        best = Math.max(best, compare(word, typed, loose))
    }
  }
  return best
}

/** Works out the spellings of a list once, so that each search is quick. */
export function createSearchIndex<T extends SearchOption>(
  options: readonly T[]
): SearchIndex<T>[] {
  return options.map((option) => ({
    option,
    own: words(option.label).map(toTerm),
    other: words(
      [option.description, ...(option.keywords ?? [])].join(" ")
    ).map(toTerm),
  }))
}

/**
 * Finds options by any of their words, in either script and however they are
 * spelled: "shrestha", "sresth" and "श्रेष्ठ" all find श्रेष्ठ. The best come first.
 * An empty query finds everything.
 */
export function searchIndex<T extends SearchOption>(
  index: readonly SearchIndex<T>[],
  query: string
): T[] {
  const terms = words(query).map(toQueryTerm)
  if (terms.length === 0) {
    return query.trim() ? [] : index.map(({ option }) => option)
  }

  function find(loose: boolean) {
    const found: { option: T; total: number }[] = []
    for (const { option, own, other } of index) {
      let total = 0
      const matches = terms.every((term, i) => {
        const inLabel = score(own, term, loose)
        const points = inLabel || score(other, term, loose) / 4
        total += points
        // A name that begins with what is typed goes before a surname.
        if (i === 0 && own[0] && score([own[0]], term, loose) >= 2) total += 0.5
        return points > 0
      })
      if (matches) found.push({ option, total })
    }
    return found
  }

  // Look for typing mistakes only if nothing is spelled as typed.
  let found = find(false)
  if (found.length === 0) found = find(true)
  // `sort` keeps the order of equal options.
  return found.sort((a, b) => b.total - a.total).map(({ option }) => option)
}

/** One search in a list. To search it often, keep a `createSearchIndex`. */
export const searchNepali = <T extends SearchOption>(
  options: readonly T[],
  query: string
): T[] => searchIndex(createSearchIndex(options), query)
