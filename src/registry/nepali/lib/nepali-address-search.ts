import {
  DISTRICTS,
  MUNICIPALITIES,
  PROVINCES,
  type NepaliAddress,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-address"

export interface AddressMatch {
  address: NepaliAddress
  /** The place itself: "Birtamod Municipality". */
  name: Record<NepaliLocale, string>
  /** What it is part of: "Jhapa, Koshi". */
  within: Record<NepaliLocale, string>
}

/**
 * Reduces a word to what stays the same however it is spelled, so "Viratnagar"
 * finds Biratnagar and "Katmandu" finds Kathmandu. Only for comparing.
 */
function fold(word: string) {
  const text = word
    .toLowerCase()
    // Devanagari: short and long vowels, the three s, b and v, n and its signs.
    .replace(/ी/g, "ि")
    .replace(/ू/g, "ु")
    .replace(/[शष]/g, "स")
    .replace(/व/g, "ब")
    .replace(/ण/g, "न")
    .replace(/[ँं]/g, "")
    .replace(/ङ्ग/g, "ङ")
    // English: long vowels, aspirated consonants, and letters used for one sound.
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/([bcdgjkpst])h+/g, "$1")
    .replace(/[vw]/g, "b")
    .replace(/z/g, "j")
    .replace(/y/g, "i")
    .replace(/([a-z])\1+/g, "$1")
  // Birtamod or Birtamode. Short words are still being typed.
  return text.length > 4 ? text.replace(/([^aeiou])e$/, "$1") : text
}

const words = (text: string) =>
  text.split(/[\s.,()/-]+/).filter(Boolean).map(fold)

/** Whether a word starts with the term, give or take one letter. */
function almostStartsWith(word: string, term: string) {
  let i = 0
  while (i < term.length && word[i] === term[i]) i++
  return (
    word.startsWith(term.slice(i + 1), i + 1) || // a wrong letter
    word.startsWith(term.slice(i), i + 1) || // a missing one
    word.startsWith(term.slice(i + 1), i) // one too many
  )
}

interface Entry extends AddressMatch {
  /** Folded words of the name, and the name written as one word. */
  own: string[]
  /** Folded words of what it is, and of the places around it. */
  around: string[]
}

let districts: Entry[] | undefined
let municipalities: Entry[] | undefined

function districtEntries(): Entry[] {
  return (districts ??= DISTRICTS.map((district) => {
    const province = PROVINCES.find(({ id }) => id === district.province)!
    const { en, ne } = district.name
    return {
      address: { province: province.id, district: district.id },
      name: district.name,
      within: province.name,
      own: [...words(en), ...words(ne), fold(en.replace(/\W/g, ""))],
      around: [...words(province.name.en), ...words(province.name.ne)],
    }
  }))
}

function municipalityEntries(): Entry[] {
  return (municipalities ??= MUNICIPALITIES.map((place) => {
    const { address, name, within } = districtEntries().find(
      (entry) => entry.address.district === place.district
    )!
    const { en, ne } = place.name
    return {
      address: { ...address, municipality: place.id },
      name: place.fullName,
      within: {
        en: `${name.en}, ${within.en}`,
        ne: `${name.ne}, ${within.ne}`,
      },
      own: [...words(en), ...words(ne), fold(en.replace(/\W/g, ""))],
      around: [name, within, place.fullName].flatMap(({ en, ne }) => [
        ...words(en),
        ...words(ne),
      ]),
    }
  }))
}

function findEntries(
  entries: Entry[],
  terms: string[],
  starts: (word: string, term: string) => boolean
) {
  const found: { entry: Entry; score: number }[] = []
  for (const entry of entries) {
    let score = 0
    const matches = terms.every((term) => {
      if (entry.own.includes(term)) score += 4
      else if (entry.own.some((word) => starts(word, term))) {
        // The less there is left to type, the likelier.
        const rest = entry.own
          .filter((word) => starts(word, term))
          .map((word) => Math.abs(word.length - term.length))
        score += 3 - Math.min(...rest) / 20
      }
      else if (entry.around.some((word) => starts(word, term))) score += 1
      else return false
      return true
    })
    if (matches) found.push({ entry, score })
  }
  return found
}

/**
 * Finds local levels by name, district or province, in either script. A number
 * is read as the ward: "birtamod 5", "जनकपुरधाम-४".
 */
export function searchAddress(
  query: string,
  {
    smallest = "ward",
    limit = 8,
  }: { smallest?: "district" | "municipality" | "ward"; limit?: number } = {}
): AddressMatch[] {
  const digits = query.replace(/[०-९]/g, (digit) =>
    String("०१२३४५६७८९".indexOf(digit))
  )
  const ward = smallest === "ward" ? Number(digits.match(/\d+/)?.[0] ?? 0) : 0
  const terms = words(digits.replace(/\d+/g, " "))
  if (terms.length === 0) return []

  const entries =
    smallest === "district" ? districtEntries() : municipalityEntries()
  const starts = (word: string, term: string) => word.startsWith(term)
  // Look for typing mistakes only if nothing is spelled as typed.
  let found = findEntries(entries, terms, starts)
  if (found.length === 0) {
    found = findEntries(entries, terms, (word, term) =>
      term.length > 4 ? almostStartsWith(word, term) : starts(word, term)
    )
  }

  return found
    // `sort` keeps the order of equal places.
    .sort((a, b) => b.score - a.score)
    .flatMap(({ entry: { address, name, within } }) => {
      if (!ward) return [{ address, name, within }]
      const place = MUNICIPALITIES.find(({ id }) => id === address.municipality)
      // No such ward there, so it can't be the place that was meant.
      return place && ward <= place.wards
        ? [{ address: { ...address, ward }, name, within }]
        : []
    })
    .slice(0, limit)
}
