export interface ReceiptItem {
  name: string
  /** In rupees, for one. */
  rate: number
  /** 1 by default. May have decimals, such as 1.5 kg. */
  quantity?: number
  /** Written after the quantity, such as "kg" or "थान". */
  unit?: string
}

export interface ReceiptTotals {
  /** Of each item, in the same order. */
  amounts: number[]
  subtotal: number
  discount: number
  /** What VAT is worked out on. */
  taxable: number
  vat: number
  total: number
}

/** To whole paisa. 1.15 × 3 is 3.4499999999999997 to a computer. */
const toPaisa = (rupees: number) =>
  Math.round(Number((rupees * 100).toFixed(4)))

/**
 * Adds up a bill in whole paisa: each item is rounded, the discount is taken
 * off in rupees, and VAT is worked out on what is left.
 */
export function getReceiptTotals(
  items: readonly ReceiptItem[],
  {
    discount = 0,
    vatPercent = 0,
  }: { discount?: number; vatPercent?: number } = {}
): ReceiptTotals {
  const amounts = items.map(({ rate, quantity = 1 }) =>
    toPaisa(rate * quantity)
  )
  const subtotal = amounts.reduce((sum, amount) => sum + amount, 0)
  // A discount can't be more than the bill.
  const off = Math.max(0, Math.min(subtotal, toPaisa(discount)))
  const taxable = subtotal - off
  const vat = toPaisa((taxable * vatPercent) / 10000)
  return {
    amounts: amounts.map((amount) => amount / 100),
    subtotal: subtotal / 100,
    discount: off / 100,
    taxable: taxable / 100,
    vat: vat / 100,
    total: (taxable + vat) / 100,
  }
}
