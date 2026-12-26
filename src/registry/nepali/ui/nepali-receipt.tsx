import * as React from "react"
import { cn } from "cn"

import {
  amountInWords,
  formatAmount,
} from "@/registry/nepali/lib/nepali-amount"
import {
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  getReceiptTotals,
  type ReceiptItem,
} from "@/registry/nepali/lib/nepali-receipt"
import type { DateValue } from "@/registry/nepali/lib/nepali-relative-time"
import { NepaliAmount, NepaliDate } from "@/registry/nepali/ui/nepali-display"

// This has no state, so it works in server components.

export interface NepaliReceiptProps
  extends Omit<React.ComponentProps<"article">, "children"> {
  seller: {
    name: string
    address?: string
    phone?: string
    /** PAN or VAT number. */
    pan?: string
  }
  /** Bill number. */
  number?: string | number
  /** Shown in BS and AD. */
  date: DateValue
  customer?: string
  items: readonly ReceiptItem[]
  /** In rupees. Taken off before VAT. */
  discount?: number
  /** Such as 13. Without it there is no line for VAT. */
  vatPercent?: number
  /** How it was paid, such as "Cash" or "eSewa". */
  paidBy?: string
  /** Last line, such as a thank you or the terms for returns. */
  note?: React.ReactNode
  /** Comes out of a printer when it appears. */
  animated?: boolean
  locale?: NepaliLocale
}

const TEXT = {
  en: {
    label: "Bill",
    pan: "PAN",
    phone: "Phone",
    number: "Bill no.",
    date: "Date",
    customer: "Name",
    item: "Item",
    quantity: "Qty",
    rate: "Rate",
    amount: "Amount",
    subtotal: "Subtotal",
    discount: "Discount",
    taxable: "Taxable amount",
    vat: "VAT",
    total: "Total",
    words: "In words",
    paidBy: "Paid by",
  },
  ne: {
    label: "बिल",
    pan: "प्यान नं.",
    phone: "फोन",
    number: "बिल नं.",
    date: "मिति",
    customer: "नाम",
    item: "विवरण",
    quantity: "परिमाण",
    rate: "दर",
    amount: "रकम",
    subtotal: "जम्मा",
    discount: "छुट",
    taxable: "कर लाग्ने रकम",
    vat: "मू.अ.कर",
    total: "कुल जम्मा",
    words: "अक्षरेपी",
    paidBy: "भुक्तानी",
  },
}

/** A paper bill with a BS date, lakh commas and the amount in words. */
export function NepaliReceipt({
  seller,
  number,
  date,
  customer,
  items,
  discount,
  vatPercent,
  paidBy,
  note,
  animated = false,
  locale = "en",
  className,
  ...props
}: NepaliReceiptProps) {
  const text = TEXT[locale]
  const digits = (value: string | number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const totals = getReceiptTotals(items, { discount, vatPercent })
  const money = (value: number) => (
    <NepaliAmount value={value} locale={locale} sign={false} paisa />
  )
  const sums = [
    (totals.discount > 0 || vatPercent !== undefined) && [
      text.subtotal,
      totals.subtotal,
    ],
    totals.discount > 0 && [text.discount, -totals.discount],
    totals.discount > 0 &&
      vatPercent !== undefined && [text.taxable, totals.taxable],
    vatPercent !== undefined && [
      `${text.vat} ${digits(vatPercent)}%`,
      totals.vat,
    ],
  ].filter((sum) => sum !== false) as [string, number][]

  return (
    <article
      data-slot="nepali-receipt"
      aria-label={
        number === undefined ? text.label : `${text.number} ${digits(number)}`
      }
      className={cn(
        "w-full max-w-sm",
        // The slot of the printer. The room at the sides is for the shadow.
        animated && "overflow-hidden before:block before:h-1.5 before:rounded-full before:bg-foreground/80 motion-reduce:before:hidden print:overflow-visible print:before:hidden",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "px-2 pb-4 drop-shadow-md print:drop-shadow-none",
          // A line at a time, as a printer does.
          animated &&
            "transition-[translate] duration-[2.4s] ease-[steps(24)] motion-reduce:transition-none starting:-translate-y-full"
        )}
      >
        <div className="bg-card px-5 pt-6 pb-8 text-sm text-card-foreground [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/0.875rem_100%]">
          <header className="text-center">
            <p className="text-lg leading-snug font-semibold text-balance">
              {seller.name}
            </p>
            {seller.address && <p>{seller.address}</p>}
            {(seller.phone || seller.pan) && (
              <p className="text-xs text-muted-foreground">
                {[
                  seller.phone && `${text.phone}: ${digits(seller.phone)}`,
                  seller.pan && `${text.pan}: ${digits(seller.pan)}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </header>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-t border-dashed border-current/40 pt-3">
            {number !== undefined && (
              <Pair name={text.number}>{digits(number)}</Pair>
            )}
            <Pair name={text.date}>
              <NepaliDate value={date} locale={locale} showGregorian />
            </Pair>
            {customer && <Pair name={text.customer}>{customer}</Pair>}
          </dl>
          <table className="mt-3 w-full border-y border-dashed border-current/40 tabular-nums">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="pt-2.5 pb-1 text-left font-normal">
                  {text.item}
                </th>
                {[text.quantity, text.rate, text.amount].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="pt-2.5 pb-1 pl-2 text-right font-normal"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>td]:pb-2.5">
              {items.map(({ name, quantity = 1, unit, rate }, i) => (
                <tr key={i} className="align-top">
                  <td className="py-1 leading-snug break-words">{name}</td>
                  <td className="py-1 pl-2 text-right whitespace-nowrap">
                    {digits(quantity)}
                    {unit && ` ${unit}`}
                  </td>
                  <td className="py-1 pl-2 text-right whitespace-nowrap">
                    {formatAmount(rate, locale)}
                  </td>
                  <td className="py-1 pl-2 text-right">
                    {money(totals.amounts[i])}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="mt-2.5 space-y-0.5">
            {sums.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{name}</dt>
                <dd>{money(value)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3 pt-1 text-lg font-bold">
              <dt>{text.total}</dt>
              <dd>
                <NepaliAmount value={totals.total} locale={locale} paisa />
              </dd>
            </div>
          </dl>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-t border-dashed border-current/40 pt-3">
            <Pair name={text.words}>{amountInWords(totals.total, locale)}</Pair>
            {paidBy && <Pair name={text.paidBy}>{paidBy}</Pair>}
          </dl>
          {note && (
            <p className="mt-4 text-center text-muted-foreground">{note}</p>
          )}
        </div>
      </div>
    </article>
  )
}

function Pair({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </>
  )
}
