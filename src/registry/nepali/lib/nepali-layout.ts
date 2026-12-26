/**
 * The Romanized layout of Nepali Unicode keyboards, where each key is one
 * letter: "nepalI" is नेपाली. The same as on sajilotyping.com and in the
 * keyboard of that name for Windows. Other keys write themselves.
 */
export const ROMANIZED_LAYOUT: Readonly<Record<string, string>> = {
  "`": "़", "~": "ऽ", $: "रु", "=": "\u200d", "+": "\u200c",
  1: "१", 2: "२", 3: "३", 4: "४", 5: "५", 6: "६", 7: "७", 8: "८", 9: "९", 0: "०",
  q: "ट", Q: "ठ", w: "ौ", W: "औ", e: "े", E: "ै", r: "र", R: "ृ", t: "त", T: "थ",
  y: "य", Y: "ञ", u: "ु", U: "ू", i: "ि", I: "ी", o: "ो", O: "ओ", p: "प", P: "फ",
  "[": "इ", "{": "ई", "]": "ए", "}": "ऐ", "\\": "ॐ", "|": "ः",
  a: "ा", A: "आ", s: "स", S: "श", d: "द", D: "ध", f: "उ", F: "ऊ", g: "ग", G: "घ",
  h: "ह", H: "अ", j: "ज", J: "झ", k: "क", K: "ख", l: "ल", L: "॥",
  z: "ष", Z: "ऋ", x: "ड", X: "ढ", c: "च", C: "छ", v: "व", V: "ँ", b: "ब", B: "भ",
  n: "न", N: "ण", m: "म", M: "ं", "<": "ङ", ".": "।", ">": "॥", "/": "्",
}

/** What the keys of an English keyboard write in the Romanized layout. */
export const fromRomanizedLayout = (keys: string) =>
  [...keys].map((key) => ROMANIZED_LAYOUT[key] ?? key).join("")
