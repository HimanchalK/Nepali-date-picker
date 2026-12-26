export interface ReceiptItem {
  name: string
  /** Size, model or brand. Written under the name. */
  detail?: string
  /** Harmonized System code, at least the first four digits. */
  hsCode?: string
  /** In rupees, for one. */
  rate: number
  /** 1 by default. May have decimals, such as 1.5 kg. */
  quantity?: number
  /** Written after the quantity, such as "kg" or "थान". */
  unit?: string
  /** No VAT is charged on it, as on rice and vegetables. */
  exempt?: boolean
}

/** In rupees, or a part of the bill, such as "5%". */
export type ReceiptDiscount = number | `${number}%`

export interface ReceiptOptions {
  /** Taken off before VAT. */
  discount?: ReceiptDiscount
  vatPercent?: number
  /** The rates have VAT in them already, as the price on a packet does. */
  ratesIncludeVat?: boolean
}

export interface ReceiptTotals {
  /** Of each item, in the same order. */
  amounts: number[]
  subtotal: number
  discount: number
  /** What VAT is worked out on. */
  taxable: number
  /** What there is no VAT on, after the discount. */
  exempt: number
  vat: number
  total: number
}

/** To whole paisa. 1.15 × 3 is 3.4499999999999997 to a computer. */
const toPaisa = (rupees: number) =>
  Math.round(Number((rupees * 100).toFixed(4)))

/** The 5 of "5%". Nothing for a discount in rupees. */
export function getDiscountPercent(discount: ReceiptDiscount | undefined) {
  return typeof discount === "string" ? Number.parseFloat(discount) : undefined
}

/**
 * Adds up a bill in whole paisa: each item is rounded, the discount is taken
 * off, and VAT is worked out on what is left of the items that have it. The
 * discount is shared between them and the exempt ones.
 */
export function getReceiptTotals(
  items: readonly ReceiptItem[],
  { discount = 0, vatPercent = 0, ratesIncludeVat = false }: ReceiptOptions = {}
): ReceiptTotals {
  const amounts = items.map(({ rate, quantity = 1 }) =>
    toPaisa(rate * quantity)
  )
  const subtotal = amounts.reduce((sum, amount) => sum + amount, 0)
  const allExempt = amounts.reduce(
    (sum, amount, i) => (items[i].exempt ? sum + amount : sum),
    0
  )
  const percent = getDiscountPercent(discount)
  const wanted =
    percent === undefined
      ? toPaisa(discount as number)
      : toPaisa((subtotal * percent) / 10000)
  // A discount can't be more than the bill.
  const off = Math.max(0, Math.min(subtotal, wanted || 0))
  const exempt =
    allExempt - (subtotal ? Math.round((off * allExempt) / subtotal) : 0)
  const rest = subtotal - off - exempt
  const vat = toPaisa(
    (rest * vatPercent) / (ratesIncludeVat ? 100 + vatPercent : 100) / 100
  )
  const taxable = ratesIncludeVat ? rest - vat : rest
  return {
    amounts: amounts.map((amount) => amount / 100),
    subtotal: subtotal / 100,
    discount: off / 100,
    taxable: taxable / 100,
    exempt: exempt / 100,
    vat: vat / 100,
    total: (taxable + exempt + vat) / 100,
  }
}
