// The keys of the Preeti font. Checked against preeti2unicode and
// nepali-keyboard-layouts (both MIT).

const VIRAMA = "्"

/** What Preeti draws for each character. "l", "m" and "{" are handled below. */
const KEYS: Record<string, string> = {
  a: "ब", b: "द", c: "अ", d: "म", e: "भ", f: "ा", g: "न", h: "ज", i: "ष्",
  j: "व", k: "प", n: "ल", o: "य", p: "उ", q: "त्र", r: "च", s: "क", t: "त",
  u: "ग", v: "ख", w: "ध", x: "ह", y: "थ", z: "श",
  A: "ब्", B: "द्य", C: "ऋ", D: "म्", E: "भ्", F: "ँ", G: "न्", H: "ज्", I: "क्ष्",
  J: "व्", K: "प्", L: "ी", M: "ः", N: "ल्", O: "इ", P: "ए", Q: "त्त", R: "च्",
  S: "क्", T: "त्", U: "ग्", V: "ख्", W: "ध्", X: "ह्", Y: "थ्", Z: "श्",
  0: "ण्", 1: "ज्ञ", 2: "द्द", 3: "घ", 4: "द्ध", 5: "छ", 6: "ट", 7: "ठ", 8: "ड", 9: "ढ",
  ")": "०", "!": "१", "@": "२", "#": "३", $: "४",
  "%": "५", "^": "६", "&": "७", "*": "८", "(": "९",
  "[": "ृ", "]": "े", "}": "ै", "\\": VIRAMA, "|": "्र", ";": "स", ":": "स्",
  "'": "ु", '"': "ू", ".": "।", "/": "र", "<": "?", ">": "श्र", "?": "रु",
  "=": ".", "+": "ं", "-": "(", _: ")", "`": "ञ", "~": "ञ्",
  // Those without a key of their own, typed with Alt and a number.
  "¡": "ज्ञ्", "¢": "द्घ", "£": "घ्", "¤": "झ्", "¥": "र्\u200d", "§": "ट्ट",
  "©": "र", "ª": "ङ", "«": "्र", "°": "ङ्ढ", "±": "+", "´": "झ", "¶": "ठ्ठ", "¿": "रू",
  "Å": "हृ", "Æ": "”", "Ë": "ङ्ग", "Ì": "न्न", "Í": "ङ्क", "Î": "ङ्ख", "Ö": "=",
  "Ø": "्य", "Ù": ";", "Ú": "’", "Û": "!", "Ü": "%", "Ý": "ट्ठ", "ß": "द्म", "å": "द्व",
  "æ": "“", "ç": "ॐ", "÷": "/", "ˆ": "फ्", "˜": "ऽ", "‘": "ॅ", "„": "ध्र", "•": "ड्ड",
  "…": "‘", "‰": "झ्", "‹": "ङ्घ", "›": "द्र",
}

/** Letters that are drawn as another letter and the hook of "m". */
const HOOKED: Record<string, string> = {
  प: "फ", भ: "झ", उ: "ऊ", त्र: "क्र", त्त: "क्त",
}

/** Letters in Preeti that are drawn with the loop of "{", as ई is. */
const REPH = "\ue000"
const SHORT_I = "\ue001"
const HOOK = "\ue002"

const LETTER = "[क-ह]़?"
/** Letters joined to one: स्त्र. */
const CLUSTER = `(?:${LETTER}${VIRAMA})*${LETTER}`
const SIGN = "[ा-ौ]"

const HOOK_BEFORE = new RegExp(
  `(त्र|त्त|प|भ|उ)(्र)?((?:${SIGN}|[ँंः])*)${HOOK}`,
  "g"
)
const I_BEFORE = new RegExp(`${SHORT_I}([ँं]?)(${CLUSTER})`, "g")
const REPH_AFTER = new RegExp(
  `(${CLUSTER})((?:${SIGN}|[ँंः])*)${REPH}`,
  "g"
)

/**
 * Turns text typed in the Preeti font into Unicode: "g]kfn" is नेपाल. Only for
 * text that is in Preeti as a whole, as English in between becomes nonsense.
 */
export function preetiToUnicode(text: string): string {
  return (
    [...text]
      .map((key) =>
        key === "l"
          ? SHORT_I
          : key === "m"
            ? HOOK
            : key === "{"
              ? REPH
              : (KEYS[key] ?? key)
      )
      .join("")
      // Half a letter and the bar of "f" make a whole one: "0f" is ण. The
      // short i may have been typed between them.
      .replace(new RegExp(`${VIRAMA}ा`, "g"), "")
      .replace(
        HOOK_BEFORE,
        (_, letter, ra = "", signs) => HOOKED[letter] + ra + signs
      )
      .replaceAll(HOOK, "")
      .replaceAll(`इ${REPH}`, "ई")
      // Drawn before its letters, but written after them: "lg" is नि.
      .replace(I_BEFORE, "$2ि$1")
      .replaceAll(SHORT_I, "ि")
      // Drawn after the letters that it is spoken before: "ug{" is गर्न.
      .replace(REPH_AFTER, `र${VIRAMA}$1$2`)
      .replaceAll(REPH, `र${VIRAMA}`)
      // In any order in Preeti, where it looks the same.
      .replace(/([ँंः]+)([ा-ौ]+)/g, "$2$1")
      .replace(/([ुूृ])([ािीेैोौ]+)/g, "$2$1")
      .replace(/([ा-ौँंः])\1+/g, "$1")
      .replace(/ेा|ाे/g, "ो")
      .replace(/ैा|ाै/g, "ौ")
      .replace(/अो/g, "ओ")
      .replace(/अौ/g, "औ")
      .replace(/अा/g, "आ")
      .replace(/एे/g, "ऐ")
      // A colon, if it isn't after a letter.
      .replace(/(^|[^\u0900-\u097f])ः/g, "$1:")
      .normalize("NFC")
  )
}
