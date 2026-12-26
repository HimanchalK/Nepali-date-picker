export type NepaliLocale = "en" | "ne"

/** Digits in the script of the language: "984" or "९८४". */
export const localizeDigits = (text: string, locale: NepaliLocale) =>
  locale === "ne"
    ? text.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])
    : text

/** Turns Nepali digits into 0 to 9 and leaves the rest of the text alone. */
export const toPlainDigits = (text: string) =>
  text.replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))

/**
 * Ten digits starting with 96, 97, 98 or 900. Deliberately not a list of the
 * prefixes in use: operators keep getting new ones (Ncell's 971 came in 2025),
 * and a list would turn away real numbers.
 */
const MOBILE = /^9(?:[678]\d|00)\d{7}$/

/** Area code and number. The codes are those in Google's libphonenumber. */
const LANDLINE =
  /^(?:1[0-6]\d{6}|99[02-6]\d{5}|(?:2[13-79]|3[135-8]|4[146-9]|5[135-7]|6[13-9]|7[15-9]|8[1-46-9]|9[1-7])[2-6]\d{5})$/

/** Digits after +977, or null if the value is not a Nepali number. */
function nationalNumber(phone: string) {
  const number = /^\+977(\d+)$/.exec(phone)?.[1]
  return number && (MOBILE.test(number) || LANDLINE.test(number)) ? number : null
}

/**
 * Reads a phone number the way people write it, with or without +977, spaces
 * and dashes, in either script. Returns it as "+9779841234567", or null. Accepts
 * mobile numbers, and landlines such as "01-4567890" when asked to.
 */
export function parsePhone(
  text: string,
  { landline = false }: { landline?: boolean } = {}
): string | null {
  // Copied contacts bring long dashes and invisible direction marks.
  const plain = toPlainDigits(text).replace(/^\s*tel:|[\s().\u200e\u200f\u2010-\u2015\u202a-\u202e-]/gi, "")
  // Without a plus, 977 is only the country code if a whole number follows:
  // 977 could also start a mobile number.
  const number = plain
    .replace(/^(?:\+|00)977|^977(?=\d{8}(?:\d\d)?$)/, "")
    .replace(/^0(?=[1-9])/, "")
  return MOBILE.test(number) || (landline && LANDLINE.test(number))
    ? `+977${number}`
    : null
}

/** Whether a "+977..." number is a mobile, which can receive an SMS. */
export const isMobilePhone = (phone: string) =>
  MOBILE.test(nationalNumber(phone) ?? "")

/**
 * "984-1234567" or "01-4567890", as written in Nepal. With `international`,
 * "+977 984-1234567" and "+977 1-4567890". Returns "" for anything else.
 */
export function formatPhone(
  phone: string | null | undefined,
  {
    locale = "en",
    international = false,
  }: { locale?: NepaliLocale; international?: boolean } = {}
): string {
  const number = phone && nationalNumber(phone)
  if (!number) return ""
  const mobile = MOBILE.test(number)
  // Kathmandu Valley's area code is 1. All others have two digits.
  const split = mobile ? 3 : number[0] === "1" ? 1 : 2
  const local = `${number.slice(0, split)}-${number.slice(split)}`
  const text = international
    ? `+977 ${local}`
    : mobile
      ? local
      : `0${local}`
  return localizeDigits(text, locale)
}
