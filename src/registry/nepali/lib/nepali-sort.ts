/**
 * What a word is sorted by. In Unicode the letters are already in order, and
 * what follows a consonant too: कल, काल, किला, क्रम. Not so क्ष, त्र and ज्ञ, which
 * come after ह in the alphabet, nor the signs ँ, ं and ः.
 */
function toKey(text: string) {
  return text
    .normalize("NFD") // ड़ is ड and a dot
    .toLowerCase()
    .replace(/[\u200c\u200d़ँंः]/g, "")
    .replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit)))
    .replace(/क्ष/g, "\u093a")
    .replace(/त्र/g, "\u093b")
    .replace(/ज्ञ/g, "\u093c")
    .replace(/\s+/g, " ")
    .trim()
}

/** Numbers and what is between them, so that कक्षा २ comes before कक्षा १०. */
const split = (key: string) => key.match(/\d+|\D+/g) ?? []

const compare = <T>(a: T, b: T) => (a < b ? -1 : a > b ? 1 : 0)

/**
 * Compares two texts in the order of the Nepali alphabet, अ to ज्ञ, for `sort`.
 * Numbers inside them are compared as numbers, in either script. English comes
 * before Nepali.
 */
export function compareNepali(a: string, b: string): number {
  const [left, right] = [split(toKey(a)), split(toKey(b))]
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    const areNumbers = /^\d/.test(left[i]) && /^\d/.test(right[i])
    const order = areNumbers
      ? compare(Number(left[i]), Number(right[i]))
      : compare(left[i], right[i])
    if (order) return order
  }
  // The signs only decide between words that are otherwise the same.
  return compare(left.length, right.length) || compare(a, b)
}

/** A sorted copy, by the text itself or by what `by` gives. */
export function sortNepali<T>(
  items: readonly T[],
  by: (item: T) => string = String
): T[] {
  return [...items].sort((a, b) => compareNepali(by(a), by(b)))
}
