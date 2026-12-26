import type { Language } from "@/lib/language-script"
import { SAMPLES } from "@/lib/samples"

/** The components of the library that have no `locale`. */
const WITHOUT_LOCALE = /^<NepaliAvatar\b/

const toNepali = new Map<string, string>(Object.entries(SAMPLES))
const toEnglish = new Map([...toNepali].map(([en, ne]) => [ne, en]))

/** Where the tag that starts at `start` ends, past any > inside braces. */
function endOfTag(code: string, start: number) {
  let depth = 0
  for (let i = start; i < code.length; i++) {
    if (code[i] === "{") depth++
    else if (code[i] === "}") depth--
    else if (code[i] === ">" && depth === 0) return i
  }
  return code.length
}

/**
 * The code of an example as it is in one language: `locale` on every component,
 * and the words in quotes.
 */
export function codeIn(code: string, language: Language) {
  const words = language === "ne" ? toNepali : toEnglish
  let result = code.replace(/\s+locale="ne"/g, "")
  if (language === "ne")
    for (const { index } of [...result.matchAll(/<Nepali\w+(?=[\s/])/g)].reverse()) {
      const tag = result.slice(index, endOfTag(result, index))
      const name = /^<\w+/.exec(tag)![0]
      if (WITHOUT_LOCALE.test(tag)) continue
      const at = index + name.length
      // On a line of its own where the others are.
      const gap = /^\n\s+/.exec(result.slice(at))?.[0] ?? " "
      result = `${result.slice(0, at)}${gap}locale="ne"${result.slice(at)}`
    }
  return result.replace(
    /"([^"\n]+)"/g,
    (quoted, text) => (words.has(text) ? `"${words.get(text)}"` : quoted)
  )
}
