/**
 * The first written syllable of a word, whole: श्रे of श्रेष्ठ, क्षे of क्षेत्री. The
 * first character alone would be श and क, which are other letters.
 */
const CONSONANT = "[\\u0915-\\u0939\\u0958-\\u095f\\u0978-\\u097f]\\u093c?"
const SYLLABLE = new RegExp(
  // Consonants joined by ्, and a vowel sign. Or a vowel by itself.
  `^(?:(?:${CONSONANT}\\u094d[\\u200c\\u200d]?)*${CONSONANT}` +
    "[\\u093a\\u093b\\u093e-\\u094c\\u094e\\u094f\\u0955-\\u0957\\u0962\\u0963]*" +
    "|[\\u0904-\\u0914\\u0950\\u0960\\u0961\\u0972-\\u0977])" +
    "[\\u0900-\\u0903]*"
)

/** Titles that aren't part of a name. */
const TITLE =
  /^(?:श्री|श्रीमती|सुश्री|श्रीमान्|डा|डॉ|प्रा|ई|इ|mr|mrs|ms|miss|dr|er|prof|shri|shree)$/i

/** The first letter of a word, as it is written in Nepali or English. */
export function firstLetter(word: string): string {
  const text = word.normalize("NFC")
  const syllable = SYLLABLE.exec(text)?.[0]
  if (syllable) return syllable
  return (/\p{L}|\p{N}/u.exec(text)?.[0] ?? "").toUpperCase()
}

/**
 * Initials of a name, without titles such as डा. or Mrs. Nepali gets one, because
 * a syllable is as wide as two English letters: श्रे, but SS.
 */
export function getInitials(name: string, count?: number): string {
  const words = name.split(/[\s.,]+/).filter((word) => /[\p{L}\p{N}]/u.test(word))
  const first = words.findIndex((word) => !TITLE.test(word))
  const own = first < 0 ? words : words.slice(first)
  if (own.length === 0) return ""
  const wanted = count ?? (/[ऀ-ॿ]/.test(own[0]) ? 1 : 2)
  // The first name, and then the last: सीता कुमारी श्रेष्ठ is सी and श्रे.
  const picked =
    wanted < 2 || own.length < 2 ? own.slice(0, 1) : [own[0], own[own.length - 1]]
  return picked.map(firstLetter).join("")
}
