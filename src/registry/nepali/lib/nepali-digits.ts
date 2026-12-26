const DEVANAGARI_ZERO = 0x0966

/** "2081" to "२०८१". Everything else in the text stays. */
export function toDevanagariDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) =>
    String.fromCharCode(DEVANAGARI_ZERO + Number(d))
  )
}

/** "२०८१" to "2081". Everything else in the text stays. */
export function fromDevanagariDigits(value: string): string {
  return value.replace(/[०-९]/g, (d) =>
    String(d.charCodeAt(0) - DEVANAGARI_ZERO)
  )
}

/**
 * Reads a number in either script, with or without commas: "१,२३,४५६.५०" is
 * 123456.5. Returns null for anything that isn't one.
 */
export function parseNepaliNumber(text: string): number | null {
  const plain = fromDevanagariDigits(text)
    .trim()
    .replace(/(?<=\d),(?=\d)/g, "")
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : null
}
