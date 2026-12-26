export type NepaliLocale = "en" | "ne"

/** 99 kharab and a bit: above this, a JavaScript number starts losing paisa. */
export const MAX_AMOUNT = 9_999_999_999_999.99

export const RUPEE_SIGN: Record<NepaliLocale, string> = { en: "Rs.", ne: "रु." }

// Written out here because Chrome has no Nepali locale data for Intl.
const toDevanagari = (text: string) =>
  text.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])

const isSupported = (value: number) => Math.abs(value) <= MAX_AMOUNT

/** "1234567.5" to "12,34,567.5": a comma after 3 digits, then after every 2. */
export function groupDigits(digits: string, locale: NepaliLocale = "en") {
  const grouped = digits.replace(/^\d+/, (rupees) =>
    rupees.replace(/\B(?=(\d{2})*\d{3}$)/g, ",")
  )
  return locale === "ne" ? toDevanagari(grouped) : grouped
}

/**
 * "12,34,567" or "१२,३४,५६७", with paisa only when there are any: "1,234.50".
 * Returns "" for a missing or unsupported amount.
 */
export function formatAmount(
  value: number | null | undefined,
  locale: NepaliLocale = "en"
): string {
  if (value == null || !isSupported(value)) return ""
  const digits = Math.abs(value).toFixed(2).replace(".00", "")
  const sign = value < 0 && Number(digits) !== 0 ? "-" : ""
  return sign + groupDigits(digits, locale)
}

/**
 * "12.35 lakh" or "१२.३५ लाख", for a dashboard or a headline. Rounded to the
 * given number of decimals. Below a thousand it is the whole amount.
 */
export function formatCompactAmount(
  value: number | null | undefined,
  locale: NepaliLocale = "en",
  decimals = 2
): string {
  if (value == null || !isSupported(value)) return ""
  const amount = Math.abs(value)
  if (amount < 1000) return formatAmount(value, locale)
  // The largest unit that still gives 1 after rounding: 99,99,999 is 1 crore.
  const unit = UNITS.find(
    ({ size }) => Number((amount / size).toFixed(decimals)) >= 1
  )!
  const count = String(Number((amount / unit.size).toFixed(decimals)))
  const sign = value < 0 ? "-" : ""
  return `${sign}${groupDigits(count, locale)} ${unit[locale]}`
}

/**
 * Tidies text being typed as an amount, in either script, to plain digits:
 * "Rs. 1,234.5" gives "1234.5". Returns null if it can't be one.
 */
export function cleanAmount(text: string): string | null {
  const plain = text
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/^\s*(nrs|rs|npr|₨|रु|रू)\.?/i, "")
    .replace(/\/[-=]\s*$/, "") // the "/-" written after an amount on a bill
    .replace(/[,\s]/g, "")
  if (!/^\d*(\.\d{0,2})?$/.test(plain)) return null
  const digits = plain.replace(/^0+(?=\d)/, "").replace(/^\./, "0.")
  return isSupported(Number(digits)) ? digits : null
}

/** Number in the text, or null: "रु. १,२३४/-" gives 1234. */
export function parseAmount(text: string): number | null {
  const digits = cleanAmount(text)
  return digits ? Number(digits) : null
}

const ONES_EN =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " "
  )
const TENS_EN =
  "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" ")

/** Nepali has its own word for every number up to 99. */
const NUMBERS_NE = `
  शून्य एक दुई तीन चार पाँच छ सात आठ नौ
  दश एघार बाह्र तेह्र चौध पन्ध्र सोह्र सत्र अठार उन्नाइस
  बीस एक्काइस बाइस तेइस चौबीस पच्चीस छब्बीस सत्ताइस अट्ठाइस उनन्तीस
  तीस एकतीस बत्तीस तेत्तीस चौँतीस पैँतीस छत्तीस सैँतीस अठतीस उनन्चालीस
  चालीस एकचालीस बयालीस त्रिचालीस चवालीस पैँतालीस छयालीस सतचालीस अठचालीस उनन्चास
  पचास एकाउन्न बाउन्न त्रिपन्न चौवन्न पचपन्न छपन्न सन्ताउन्न अन्ठाउन्न उनन्साठी
  साठी एकसट्ठी बयसट्ठी त्रिसट्ठी चौँसट्ठी पैँसट्ठी छयसट्ठी सतसट्ठी अठसट्ठी उनन्सत्तरी
  सत्तरी एकहत्तर बहत्तर त्रिहत्तर चौहत्तर पचहत्तर छयहत्तर सतहत्तर अठहत्तर उनासी
  असी एकासी बयासी त्रियासी चौरासी पचासी छयासी सतासी अठासी उनान्नब्बे
  नब्बे एकान्नब्बे बयान्नब्बे त्रियान्नब्बे चौरान्नब्बे पन्चान्नब्बे छयान्नब्बे सन्तान्नब्बे अन्ठान्नब्बे उनान्सय
`
  .trim()
  .split(/\s+/)

const UNITS = [
  { size: 1e11, en: "kharab", ne: "खर्ब" },
  { size: 1e9, en: "arab", ne: "अर्ब" },
  { size: 1e7, en: "crore", ne: "करोड" },
  { size: 1e5, en: "lakh", ne: "लाख" },
  { size: 1e3, en: "thousand", ne: "हजार" },
  { size: 100, en: "hundred", ne: "सय" },
]

/** Words for 0 to 99. */
function smallNumber(n: number, locale: NepaliLocale) {
  if (locale === "ne") return NUMBERS_NE[n]
  if (n < 20) return ONES_EN[n]
  const ones = n % 10 ? `-${ONES_EN[n % 10]}` : ""
  return TENS_EN[Math.floor(n / 10)] + ones
}

function wholeNumber(n: number, locale: NepaliLocale) {
  if (n === 0) return smallNumber(0, locale)
  const words: string[] = []
  for (const unit of UNITS) {
    const count = Math.floor(n / unit.size)
    if (count) words.push(smallNumber(count, locale), unit[locale])
    n %= unit.size
  }
  if (n) words.push(smallNumber(n, locale))
  return words.join(" ")
}

/**
 * The amount as written on a cheque: "One lakh twenty thousand rupees and fifty
 * paisa only", or "एक लाख बीस हजार रुपैयाँ पचास पैसा मात्र". Returns "" for a
 * missing, negative or unsupported amount.
 */
export function amountInWords(
  value: number | null | undefined,
  locale: NepaliLocale = "en"
): string {
  if (value == null || !(value >= 0) || !isSupported(value)) return ""
  const [rupees, paisa] = value.toFixed(2).split(".").map(Number)

  const parts: string[] = []
  if (rupees || !paisa) {
    const unit = locale === "ne" ? "रुपैयाँ" : rupees === 1 ? "rupee" : "rupees"
    parts.push(`${wholeNumber(rupees, locale)} ${unit}`)
  }
  if (paisa) {
    const unit = locale === "ne" ? "पैसा" : "paisa"
    parts.push(`${smallNumber(paisa, locale)} ${unit}`)
  }
  if (locale === "ne") return `${parts.join(" ")} मात्र`
  const text = `${parts.join(" and ")} only`
  return text[0].toUpperCase() + text.slice(1)
}
