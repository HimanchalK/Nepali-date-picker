import { WORDS } from "@/registry/nepali/lib/nepali-words"

const VIRAMA = "्"
/** Joiner that keeps र् as the "eyelash" of गर्‍यो. */
const JOINER = "\u200d"

const CONSONANTS: Record<string, string> = {
  k: "क", q: "क", kh: "ख", g: "ग", gh: "घ",
  c: "क", ch: "च", chh: "छ", j: "ज", z: "ज", jh: "झ", Y: "ञ",
  T: "ट", Th: "ठ", D: "ड", Dh: "ढ", N: "ण",
  t: "त", th: "थ", d: "द", dh: "ध", n: "न",
  p: "प", ph: "फ", f: "फ", b: "ब", bh: "भ", m: "म",
  y: "य", r: "र", l: "ल", v: "व", w: "व",
  sh: "श", Sh: "ष", s: "स", h: "ह",
  x: "क्ष", ksh: "क्ष", kSh: "क्ष", gy: "ज्ञ",
}

/** Each vowel as a letter, and as the sign that follows a consonant. */
const VOWELS: Record<string, [letter: string, sign: string]> = {
  a: ["अ", ""], aa: ["आ", "ा"], A: ["आ", "ा"],
  i: ["इ", "ि"], ii: ["ई", "ी"], ee: ["ई", "ी"], I: ["ई", "ी"],
  u: ["उ", "ु"], uu: ["ऊ", "ू"], oo: ["ऊ", "ू"], U: ["ऊ", "ू"],
  e: ["ए", "े"], ai: ["ऐ", "ै"], o: ["ओ", "ो"], au: ["औ", "ौ"], ou: ["औ", "ौ"],
  R: ["ऋ", "ृ"], Ri: ["ऋ", "ृ"],
}

const SIGNS: Record<string, string> = { M: "ं", "~": "ँ", H: "ः" }

const DEVANAGARI_DIGITS = "०१२३४५६७८९"

/** The longest key of a table that the text has at this place. */
function keyAt(table: object, text: string, at: number) {
  for (let length = 3; length > 0; length--) {
    const key = text.slice(at, at + length)
    if (key.length === length && Object.hasOwn(table, key)) return key
  }
}

/**
 * Writes one romanized word in Devanagari, letter by letter: "namaste" is
 * नमस्ते. `aa` is ा; capital T, D and N are ट, ड and ण; M, ~ and H are ं, ँ and ः;
 * a backslash after a consonant is ्.
 */
export function transliterate(word: string): string {
  // A capital at the start is a habit ("Nepal"), not a ट or ण.
  // Nor do capitals that have no letter of their own mean anything.
  const text = word.replace(/^[A-Z]|[BCEFGJKLOPQVWXZ]|S(?!h)/g, (letter) =>
    letter.toLowerCase()
  )
  let result = ""
  // The last letter is a consonant that can still take a vowel or join another.
  let open = false

  for (let i = 0; i < text.length; ) {
    const join = open ? VIRAMA : ""

    // n takes the shape of what follows it: ङ्क, ञ्ज, ण्ट. But न्छ keeps it.
    const nasal = /^n(?:g(?!y)|(?=[kq])|(?=(?:ch(?!h)|j))|(?=[TD]))/.exec(text.slice(i))?.[0]
    if (nasal) {
      const next = text[i + nasal.length]
      if (nasal === "ng") {
        // तामाङ and स्याङ्जा, but गङ्गा and सङ्घ.
        const hasG = next !== undefined && /[aeiouAIURghry]/.test(next)
        result += join + "ङ"
        i += hasG ? 1 : 2
        // "ngg" is the long way to write the same.
        if (next === "g") i += 1
      } else {
        result += join + (/[kq]/.test(next) ? "ङ" : /[cj]/.test(next) ? "ञ" : "ण")
        i += 1
      }
      open = true
      continue
    }

    // गर्‍यो, मर्‍यो. Elsewhere ry is as in सूर्य.
    if (text.slice(i) === "ryo") return `${result}${join}र${VIRAMA}${JOINER}यो`

    const consonant = keyAt(CONSONANTS, text, i)
    if (consonant) {
      result += join + CONSONANTS[consonant]
      open = true
      i += consonant.length
      continue
    }

    const vowel = keyAt(VOWELS, text, i)
    if (vowel) {
      result += VOWELS[vowel][open ? 1 : 0]
      i += vowel.length
    } else {
      const char = text[i]
      result += open && char === "\\" ? VIRAMA : (SIGNS[char] ?? char)
      i += 1
    }
    open = false
  }
  return result
}

/**
 * Reduces a romanized word to what people agree on, so that "khatiwada" and
 * "khaativaDaa" are the same.
 */
export const foldRoman = (word: string) =>
  word
    .toLowerCase()
    .replace(/aa+/g, "a")
    .replace(/ee|ii/g, "i")
    .replace(/oo|uu/g, "u")
    .replace(/ou/g, "au")
    .replace(/x/g, "ks")
    .replace(/chh/g, "ch")
    .replace(/sh/g, "s")
    .replace(/ph/g, "f")
    .replace(/[vw]/g, "b")
    .replace(/z/g, "j")
    .replace(/q/g, "k")
    .replace(/ngg?/g, "n")
    .replace(/m(?=[bp])/g, "n")
    .replace(/([a-z])\1/g, "$1")

const ROMAN: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ng", च: "ch", छ: "chh", ज: "j",
  झ: "jh", ञ: "n", ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th",
  द: "d", ध: "dh", न: "n", प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y",
  र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
  अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ए: "e", ऐ: "ai", ओ: "o",
  औ: "au", ऋ: "ri", "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "े": "e",
  "ै": "ai", "ो": "o", "ौ": "au", "ृ": "ri", "ः": "",
}

/** Every folded spelling of a Nepali word, the most careful one first. */
function spellings(word: string): string[] {
  // Silent or not, an unwritten vowel is a "*" until the end.
  const roman = word
    .replace(/\u200d/g, "")
    .replace(/ज्ञ/g, "ग्य")
    .replace(/[क-ह](?![ा-्])/g, "$&*")
    .replace(/्/g, "")
    .replace(/[^*ँं]/g, (char) => ROMAN[char] ?? "")
  const isShort = !/[aeiou*].*[aeiou*]/.test(roman)
  // A last य is heard or not: विद्यालय is "vidyalaya" or "vidyalay".
  const endsInCluster = /(्[क-ह]|य)$/.test(word)

  let forms = [""]
  for (let i = 0; i < roman.length; i++) {
    const char = roman[i]
    const isLast = i === roman.length - 1
    const options =
      char === "ँ"
        ? ["", "n"]
        : char === "ं" // Rarely written at the end: तपाईं is "tapai".
          ? isLast ? ["n", ""] : ["n"]
        : char !== "*"
          ? [char]
          : isLast
            ? // छ is "cha" and श्रेष्ठ "shrestha", but राम is "ram".
              isShort || endsInCluster ? ["a", ""] : [""]
            : // The first is always heard: कमला is "kamala" or "kamla".
              /[aeiou*]/.test(roman.slice(0, i)) ? ["a", ""] : ["a"]
    // They double with every such vowel. A very long word has enough of them.
    const kept = forms.length < 128 ? options : options.slice(0, 1)
    forms = forms.flatMap((form) => kept.map((option) => form + option))
  }
  return forms.map(foldRoman)
}

let dictionary: Map<string, string[]> | undefined

function addWord(to: Map<string, string[]>, entry: string) {
  const [word, listed] = entry.split(":")
  const keys = [...(listed?.split(",").map(foldRoman) ?? []), ...spellings(word)]
  for (const key of new Set(keys)) {
    const known = to.get(key)
    if (!known) to.set(key, [word])
    else if (!known.includes(word)) known.push(word)
  }
}

let listed: Map<string, string> | undefined

/**
 * Every way a Nepali word may be written in English letters, as `foldRoman`
 * leaves them. For finding श्रेष्ठ by "shrestha".
 */
export function romanSpellings(word: string): string[] {
  listed ??= new Map(
    WORDS.trim()
      .split(/\s+/)
      .filter((entry) => entry.includes(":"))
      .map((entry) => entry.split(":") as [string, string])
  )
  const known = listed.get(word)?.split(",").map(foldRoman) ?? []
  return [...new Set([...known, ...spellings(word)])]
}

/** Built on first use, in about 20 milliseconds. */
function lookUp(word: string, extra?: Map<string, string[]>) {
  if (!dictionary) {
    dictionary = new Map()
    for (const entry of WORDS.trim().split(/\s+/)) addWord(dictionary, entry)
  }
  const key = foldRoman(word)
  return [...(extra?.get(key) ?? []), ...(dictionary.get(key) ?? [])]
}

/** Your own words, in the form `suggestWords` takes them. */
export function createWordList(words: readonly string[]) {
  const list = new Map<string, string[]>()
  for (const word of words) addWord(list, word)
  return list
}

/** Endings that are written onto a word: रामको, घरमा. The longest come first. */
const ENDINGS = Object.entries({
  harulai: "हरूलाई", haruko: "हरूको", harule: "हरूले", haru: "हरू",
  samma: "सम्म", dekhi: "देखि", sanga: "सँग", bata: "बाट", lai: "लाई",
  ko: "को", ka: "का", ki: "की", le: "ले", ma: "मा",
})

function withEnding(word: string, extra?: Map<string, string[]>) {
  for (const [roman, ending] of ENDINGS) {
    const stem = word.slice(0, -roman.length)
    if (stem.length < 2 || foldRoman(word.slice(stem.length)) !== foldRoman(roman)) continue
    const stems = lookUp(stem, extra)
    if (stems.length > 0) return stems.map((found) => found + ending)
  }
  return []
}

/** Swaps the letters that English writes the same: त and ट, द and ड. */
const swapDental = (text: string) =>
  text.replace(/[तथदध]/g, (char) => "टठडढ"["तथदध".indexOf(char)])

/**
 * The ways to write a romanized word in Nepali, the likeliest first. Known words
 * are found however they are spelled: "himanchal" and "himaanchal" both give
 * हिमाञ्चल. Others follow the rules of `transliterate`.
 */
export function suggestWords(
  word: string,
  { words, limit = 5 }: { words?: Map<string, string[]>; limit?: number } = {}
): string[] {
  if (!word) return []
  // An abbreviation, such as NGO or PDF, stays as it is unless another is chosen.
  if (/^[A-Z]{2,}$/.test(word)) {
    return [word, ...suggestWords(word.toLowerCase(), { words, limit })].slice(0, limit)
  }
  const exact = transliterate(word)
  // Nepali words rarely end in a short इ, and a written "a" at the end of a
  // longer word is a long one: "pokhara" is पोखरा. Not in names like राजेन्द्र.
  const usual = exact
    .replace(/ि$/, "ी")
    .replace(
      /[क-ह]$/,
      /[aeiou].*[^aeiou]a$/i.test(word) &&
        !/([dgkpt]r|chh|shw|shn|[jnt]y|[aeiou].*ay)a$/.test(word)
        ? "$&ा"
        : "$&"
    )
  // Signs, or capitals inside a word, say exactly what is meant.
  const isExplicit = /[~\\]|.[A-Z]/.test(word)

  const known = [...lookUp(word, words), ...withEnding(word, words)]
    // So does "aa", at least about that vowel.
    .filter((found) => !word.includes("aa") || /[ाआ]/.test(found))
  const guesses = isExplicit
    ? [exact, ...known]
    : [...known, usual, exact, swapDental(usual), transliterate(word.replace(/^([^a]*)a(?![aiu])/, "$1aa"))]
  return [...new Set(guesses)].slice(0, limit)
}

/** Digits, words and the danda (from |) of a longer romanized text. */
export function toNepaliText(
  text: string,
  options?: { words?: Map<string, string[]> }
): string {
  return text
    .replace(/[A-Za-z~\\]+/g, (word) =>
      /[A-Za-z]/.test(word) ? suggestWords(word, options)[0] : word
    )
    .replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)])
    .replace(/\|/g, "।")
}

/**
 * Keeps Nepali text in step with the romanized text it comes from, such as a
 * name that a form asks for in both. `before` and `after` are the romanized
 * text. Words that were corrected in the Nepali text stay corrected. If it no
 * longer matches word for word, it is left alone until it is emptied.
 */
export function followText(
  nepali: string,
  before: string,
  after: string,
  options?: { words?: Map<string, string[]> }
): string {
  const split = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean)
  const from = split(before)
  const written = split(nepali)
  if (written.length > 0 && written.length !== from.length) return nepali
  const known = new Map(from.map((word, i) => [word, written[i]]))
  return split(after)
    .map((word) => known.get(word) ?? toNepaliText(word, options))
    .join(" ")
}
