const LETTERS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ng", च: "ch", छ: "chh", ज: "j",
  झ: "jh", ञ: "n", ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th",
  द: "d", ध: "dh", न: "n", प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y",
  र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
}

const VOWELS: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ए: "e", ऐ: "ai",
  ओ: "o", औ: "au", ऑ: "o",
  "ा": "aa", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "े": "e",
  "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o",
}

/** Names that people write in another way than they sound. */
const KNOWN: Record<string, string> = {
  काठमाडौँ: "kathmandu",
  काठमाडौं: "kathmandu",
}

/**
 * Words that others often end with. They are read on their own: विराटनगर is
 * "virat-nagar", where the letters alone would give "virtangar".
 */
const ENDING =
  /(?<=.{2})(?:नगर|पुर|गढी|गढ|पोखरी|बजार|शहर|दह|माई|नाथ|पालिका|गञ्ज|गंज|स्थान|कोट|खोला|घाट|डाँडा)$/

interface Sound {
  text: string
  isVowel: boolean
  /** The "a" that a consonant has when nothing else is written. */
  isUnwritten?: boolean
}

function toSounds(word: string): Sound[] {
  const sounds: Sound[] = []
  const letters = [...word]
  letters.forEach((letter, i) => {
    const next = letters[i + 1] ?? ""
    if (LETTERS[letter]) {
      // ङ्ग is "ng" and ङ्क "nk", not "ngg" and "ngk".
      const isNasal =
        letter === "ङ" && next === "्" && /[कखगघ]/.test(letters[i + 2])
      sounds.push({ text: isNasal ? "n" : LETTERS[letter], isVowel: false })
      if (next !== "्" && !VOWELS[next])
        sounds.push({ text: "a", isVowel: true, isUnwritten: true })
    } else if (VOWELS[letter]) {
      sounds.push({ text: VOWELS[letter], isVowel: true })
    } else if (letter === "ं" || (letter === "ँ" && next)) {
      sounds.push({ text: /[पबभम]/.test(next) ? "m" : "n", isVowel: false })
    }
  })
  return sounds
}

/** Leaves out the unwritten vowels that are not heard. */
function dropSilent(sounds: Sound[], endsInCluster: boolean) {
  const count = () => sounds.filter(({ isVowel }) => isVowel).length
  // राम ends in m, but कृष्ण in "na", and छ would have no vowel left.
  if (sounds.at(-1)?.isUnwritten && count() > 1 && !endsInCluster) sounds.pop()
  // Between two syllables: सरकार is sarkar. But कमला and पोखरा keep theirs.
  const isOpen = sounds.at(-1)?.isVowel
  for (let i = sounds.length - 3; i >= 2; i--) {
    if (count() < (isOpen ? 4 : 3)) break
    const isBetween =
      !sounds[i - 1].isVowel &&
      sounds[i - 2].isVowel &&
      !sounds[i + 1].isVowel &&
      (sounds[i + 2].isVowel || sounds[i + 2].text === "r")
    if (sounds[i].isUnwritten && isBetween) sounds.splice(i, 1)
  }
  return sounds
}

function readWord(word: string): Sound[] {
  if (Object.hasOwn(KNOWN, word)) return [{ text: KNOWN[word], isVowel: false }]
  const ending = ENDING.exec(word)
  if (ending)
    return [...readWord(word.slice(0, ending.index)), ...readWord(ending[0])]
  const text = word.replace(/ज्ञ/g, "ग्य").replace(/[\u200c\u200d़]/g, "")
  // गञ्ज and बङ्ग end in their last consonant, unlike कृष्ण.
  return dropSilent(toSounds(text), /[^ङञ]्.$/.test(text))
}

function romanizeWord(word: string, words: Record<string, string>): string {
  if (Object.hasOwn(words, word)) return words[word]
  const sounds = readWord(word)
  // नाम is naam, but नेपाल is nepal: only a short word needs its long vowel.
  const isShort =
    !sounds.at(-1)?.isVowel &&
    sounds.filter(({ isVowel }) => isVowel).length === 1
  return sounds
    .map(({ text }) => (text === "aa" && !isShort ? "a" : text))
    .join("")
}
const DEVANAGARI_WORD = /[\u0900-\u0965\u0970-\u097f\u200c\u200d]+/g

export interface RomanOptions {
  /** Spellings of your own, such as `{ श्रेष्ठ: "shresta" }`. */
  words?: Record<string, string>
}

/**
 * Writes Nepali in English letters, as people do in a chat: "मेरो नाम सीता हो।"
 * is "mero naam sita ho." Everything else in the text stays.
 */
export function toRomanNepali(
  text: string,
  { words = {} }: RomanOptions = {}
): string {
  return text
    .normalize("NFC")
    .replace(/।/g, ".")
    .replace(DEVANAGARI_WORD, (word) => romanizeWord(word, words))
    .replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit)))
}

/**
 * The end of a web address for a title: "मेरो नाम" is "mero-naam", and
 * "SEE २०८३ को नतिजा" is "see-2083-ko-natija". Returns "" if there is nothing
 * to write, as for "!?", so have something else ready, such as an id.
 */
export function nepaliSlug(
  text: string,
  { maxLength, ...options }: RomanOptions & { maxLength?: number } = {}
): string {
  const slug = toRomanNepali(text, options)
    .normalize("NFKD") // é is e and an accent
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  if (!maxLength || slug.length <= maxLength) return slug
  // At the end of a word, unless the first word is already too long.
  const cut = slug.slice(0, maxLength + 1).lastIndexOf("-")
  return slug.slice(0, cut > 0 ? cut : maxLength)
}
