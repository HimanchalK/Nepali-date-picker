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
  getDiscountPercent,
  getReceiptTotals,
  type ReceiptItem,
  type ReceiptOptions,
} from "@/registry/nepali/lib/nepali-receipt"
import type { DateValue } from "@/registry/nepali/lib/nepali-relative-time"
import { NepaliAmount, NepaliDate } from "@/registry/nepali/ui/nepali-display"

// This has no state, so it works in server components.

export interface ReceiptParty {
  name: string
  address?: string
  phone?: string
  /** PAN or VAT number. */
  pan?: string
}

export interface NepaliReceiptProps
  extends Omit<React.ComponentProps<"article">, "children" | "title">,
    ReceiptOptions {
  /** A roll of a till, or a sheet with a column for everything. */
  layout?: "roll" | "sheet"
  /** What kind of bill it is, such as "Tax Invoice" or "कर बीजक". */
  title?: string
  seller: ReceiptParty
  /** Bill number. */
  number?: string | number
  /** Day of the sale. Shown in BS and AD. */
  date: DateValue
  /** Day the bill was made, if that was another day. */
  issueDate?: DateValue
  /** A name, or a name with an address and PAN. */
  customer?: string | ReceiptParty
  items: readonly ReceiptItem[]
  /** Such as 13. Without it there is no line for VAT. */
  vatPercent?: number
  /** How it was paid, such as "Cash" or "eSewa". */
  paidBy?: string
  /** What was paid, in rupees. The change, or what is left to pay, is worked out. */
  received?: number
  /** Which copy of the original this is. The first bill has none. */
  copy?: number
  /** A line for the seller to sign on. */
  signature?: boolean
  /** Below everything, such as a thank you or a QR code. */
  note?: React.ReactNode
  /** Comes out of a printer when it appears. */
  animated?: boolean
  locale?: NepaliLocale
}

const TEXT = {
  en: {
    label: "Bill",
    copy: "Copy of original",
    pan: "PAN",
    phone: "Phone",
    number: "Bill no.",
    date: "Date",
    issueDate: "Issued",
    customer: "Name",
    address: "Address",
    serial: "S.N.",
    hsCode: "HS code",
    item: "Item",
    quantity: "Qty",
    rate: "Rate",
    amount: "Amount",
    noVat: "No VAT",
    subtotal: "Subtotal",
    discount: "Discount",
    taxable: "Taxable amount",
    exempt: "Exempt amount",
    vat: "VAT",
    total: "Total",
    included: "In this total",
    words: "In words",
    paidBy: "Paid by",
    received: "Received",
    change: "Change",
    due: "Left to pay",
    signature: "Seller’s signature",
  },
  ne: {
    label: "बिल",
    copy: "सक्कलको प्रतिलिपि",
    pan: "प्यान नं.",
    phone: "फोन",
    number: "बिल नं.",
    date: "मिति",
    issueDate: "जारी मिति",
    customer: "नाम",
    address: "ठेगाना",
    serial: "सि.नं.",
    hsCode: "एच.एस. कोड",
    item: "विवरण",
    quantity: "परिमाण",
    rate: "दर",
    amount: "रकम",
    noVat: "कर नलाग्ने",
    subtotal: "जम्मा",
    discount: "छुट",
    taxable: "कर लाग्ने रकम",
    exempt: "कर नलाग्ने रकम",
    vat: "मू.अ.कर",
    total: "कुल जम्मा",
    included: "यसमा समावेश",
    words: "अक्षरेपी",
    paidBy: "भुक्तानी",
    received: "बुझेको",
    change: "फिर्ता",
    due: "तिर्न बाँकी",
    signature: "बिक्रेताको सही",
  },
}

// Paper is white and ink is black, whatever the theme. In a dark theme the
// bill would otherwise come out of a real printer in pale grey.
const FAINT = "text-neutral-600"
const RULE = "border-dashed border-neutral-400"

/** A paper bill with a BS date, lakh commas, VAT and the amount in words. */
export function NepaliReceipt({
  layout = "roll",
  title,
  seller,
  number,
  date,
  issueDate,
  customer,
  items,
  discount,
  vatPercent,
  ratesIncludeVat = false,
  paidBy,
  received,
  copy,
  signature = false,
  note,
  animated = false,
  locale = "en",
  className,
  ...props
}: NepaliReceiptProps) {
  const text = TEXT[locale]
  const isSheet = layout === "sheet"
  const digits = (value: string | number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const money = (value: number) => (
    <NepaliAmount value={value} locale={locale} sign={false} paisa />
  )

  const totals = getReceiptTotals(items, {
    discount,
    vatPercent,
    ratesIncludeVat,
  })
  const hasVat = vatPercent !== undefined
  const hasExempt = hasVat && items.some((item) => item.exempt)
  const discountPercent = getDiscountPercent(discount)
  const buyer = typeof customer === "string" ? { name: customer } : customer
  // Less than nothing is still to be paid. In whole paisa, as the total is.
  const change =
    received === undefined
      ? 0
      : (Math.round(received * 100) - Math.round(totals.total * 100)) / 100

  const quantityOf = ({ quantity = 1, unit }: ReceiptItem) =>
    `${digits(quantity)}${unit ? ` ${unit}` : ""}`
  const sumOf = (item: ReceiptItem) =>
    `${quantityOf(item)} × ${formatAmount(item.rate, locale)}`
  /** What the law wants to know of an item, in small print. */
  const detailsOf = ({ detail, hsCode, exempt }: ReceiptItem) =>
    [
      detail,
      !isSheet && hsCode && `${text.hsCode} ${digits(hsCode)}`,
      hasExempt && exempt && text.noVat,
    ]
      .filter(Boolean)
      .join(" · ")

  const beforeVat: Line[] = [
    totals.discount > 0 && [
      `${text.discount}${discountPercent === undefined ? "" : ` ${digits(discountPercent)}%`}`,
      -totals.discount,
    ],
  ]
  const vatLines: Line[] = [
    hasExempt && [text.exempt, totals.exempt],
    hasVat &&
      (totals.discount > 0 || hasExempt || ratesIncludeVat) && [
        text.taxable,
        totals.taxable,
      ],
    hasVat && [`${text.vat} ${digits(vatPercent)}%`, totals.vat],
  ]
  // With VAT in the rates there is nothing to add: it is told after the total.
  const sums = lines(beforeVat, ratesIncludeVat ? [] : vatLines)

  const heading = (title || copy) && (
    <div className={isSheet ? "@lg:text-right" : "mt-3 text-center"}>
      {title && (
        <p
          className={cn(
            "leading-snug font-semibold",
            isSheet ? "text-xl" : "text-base"
          )}
        >
          {title}
        </p>
      )}
      {!!copy && (
        <p className={FAINT}>
          {text.copy} {digits(copy)}
        </p>
      )}
    </div>
  )

  const about = (
    <>
      {number !== undefined && <Pair name={text.number}>{digits(number)}</Pair>}
      <Pair name={text.date}>
        <NepaliDate value={date} locale={locale} showGregorian />
      </Pair>
      {issueDate !== undefined && (
        <Pair name={text.issueDate}>
          <NepaliDate value={issueDate} locale={locale} showGregorian />
        </Pair>
      )}
    </>
  )

  const buyerPairs = buyer && (
    <>
      <Pair name={text.customer}>{buyer.name}</Pair>
      {buyer.address && <Pair name={text.address}>{buyer.address}</Pair>}
      {buyer.phone && <Pair name={text.phone}>{digits(buyer.phone)}</Pair>}
      {buyer.pan && <Pair name={text.pan}>{digits(buyer.pan)}</Pair>}
    </>
  )

  const summary = (
    <div>
      <dl className="space-y-1">
        {sums.length > 0 && (
          <Sum name={text.subtotal}>{money(totals.subtotal)}</Sum>
        )}
        {sums.map(([name, value]) => (
          <Sum key={name} name={name}>
            {money(value)}
          </Sum>
        ))}
        <div className="flex items-baseline justify-between gap-3 pt-1.5 text-xl leading-snug font-semibold">
          <dt>{text.total}</dt>
          <dd>
            <NepaliAmount value={totals.total} locale={locale} paisa />
          </dd>
        </div>
      </dl>
      {ratesIncludeVat && hasVat && (
        <div className="mt-2 text-xs">
          <p className={FAINT}>{text.included}</p>
          <dl className="mt-0.5 space-y-0.5">
            {lines(vatLines).map(([name, value]) => (
              <Sum key={name} name={name}>
                {money(value)}
              </Sum>
            ))}
          </dl>
        </div>
      )}
    </div>
  )

  const payment = (
    <Pairs>
      <Pair name={text.words}>{amountInWords(totals.total, locale)}</Pair>
      {paidBy && <Pair name={text.paidBy}>{paidBy}</Pair>}
      {received !== undefined && (
        <Pair name={text.received}>{money(received)}</Pair>
      )}
      {change > 0 && <Pair name={text.change}>{money(change)}</Pair>}
      {change < 0 && (
        <Pair name={text.due}>
          <span className="font-semibold">{money(-change)}</span>
        </Pair>
      )}
    </Pairs>
  )

  const sign = signature && (
    <p
      className={cn(
        "ml-auto w-44 border-t border-neutral-500 pt-1.5 text-center",
        FAINT,
        isSheet ? "mt-16" : "mt-14"
      )}
    >
      {text.signature}
    </p>
  )

  const footer = note && (
    <div className={cn("mt-5 text-center", FAINT)}>{note}</div>
  )

  return (
    <article
      data-slot="nepali-receipt"
      data-layout={layout}
      lang={locale}
      aria-label={[
        title ?? (number === undefined && text.label),
        number !== undefined && `${text.number} ${digits(number)}`,
      ]
        .filter(Boolean)
        .join(", ")}
      className={cn(
        "@container w-full",
        isSheet ? "max-w-3xl print:max-w-none" : "max-w-sm",
        // The slot of the printer. The room at the sides is for the shadow.
        animated &&
          "overflow-hidden before:block before:h-1.5 before:rounded-full before:bg-foreground/80 motion-reduce:before:hidden print:overflow-visible print:before:hidden",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "px-2 pb-4 drop-shadow-md print:p-0 print:drop-shadow-none",
          // A line at a time, as a printer does.
          animated &&
            "transition-[translate] duration-[2.4s] ease-[steps(24)] motion-reduce:transition-none starting:-translate-y-full"
        )}
      >
        <div
          className={cn(
            "bg-white text-sm text-neutral-900 [&_time>span]:text-neutral-600 print:p-0",
            isSheet
              ? "p-6 @lg:p-10"
              : "px-5 pt-6 pb-8 [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/0.875rem_100%] print:[mask:none]"
          )}
        >
          {isSheet ? (
            <>
              <header className="grid gap-6 @lg:grid-cols-[1fr_auto]">
                <Seller {...seller} text={text} digits={digits} />
                {heading}
              </header>
              <div className="mt-6 grid gap-x-10 gap-y-4 border-y border-neutral-300 py-4 @lg:grid-cols-[1fr_auto]">
                {buyerPairs ? (
                  <Pairs>{buyerPairs}</Pairs>
                ) : (
                  <span className="@max-lg:hidden" />
                )}
                <Pairs>{about}</Pairs>
              </div>
              <table className="mt-2 w-full tabular-nums">
                <thead className={cn("border-b border-neutral-300 text-xs", FAINT)}>
                  <tr>
                    <Th className="w-0 pr-4 text-left @max-lg:hidden">
                      {text.serial}
                    </Th>
                    {items.some((item) => item.hsCode) && (
                      <Th className="w-0 pr-4 pl-0 text-left whitespace-nowrap @max-lg:hidden">
                        {text.hsCode}
                      </Th>
                    )}
                    <Th className="pl-0 text-left">{text.item}</Th>
                    <Th className="@max-lg:hidden">{text.quantity}</Th>
                    <Th className="@max-lg:hidden">{text.rate}</Th>
                    <Th>{text.amount}</Th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr
                      key={i}
                      className="break-inside-avoid border-b border-neutral-200 align-top [&>td]:py-2.5"
                    >
                      <td className="pr-4 @max-lg:hidden">{digits(i + 1)}</td>
                      {items.some(({ hsCode }) => hsCode) && (
                        <td className="pr-4 @max-lg:hidden">
                          {item.hsCode && digits(item.hsCode)}
                        </td>
                      )}
                      <td className="leading-snug break-words">
                        {item.name}
                        <Details>{detailsOf(item)}</Details>
                        {/* What has no column of its own on a phone. */}
                        {item.hsCode && (
                          <Details className="@lg:hidden">
                            {`${text.hsCode} ${digits(item.hsCode)}`}
                          </Details>
                        )}
                        <Details className="@lg:hidden">{sumOf(item)}</Details>
                      </td>
                      <td className="pl-4 text-right whitespace-nowrap @max-lg:hidden">
                        {quantityOf(item)}
                      </td>
                      <td className="pl-4 text-right whitespace-nowrap @max-lg:hidden">
                        {money(item.rate)}
                      </td>
                      <td className="pl-4 text-right">
                        {money(totals.amounts[i])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 grid break-inside-avoid gap-x-12 gap-y-6 @lg:grid-cols-[1fr_17rem]">
                <div className="@lg:order-last">{summary}</div>
                {payment}
              </div>
              {sign}
              {footer}
            </>
          ) : (
            <>
              <header className="text-center">
                <Seller {...seller} text={text} digits={digits} />
                {heading}
              </header>
              <div className={cn("mt-4 border-t pt-3", RULE)}>
                <Pairs>
                  {about}
                  {buyerPairs}
                </Pairs>
              </div>
              <div className={cn("mt-3 border-y py-2.5", RULE)}>
                <table className="w-full tabular-nums">
                  <thead className={cn("text-xs", FAINT)}>
                    <tr>
                      <Th className="py-0 text-left">{text.item}</Th>
                      <Th className="py-0">{text.amount}</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => (
                      <tr
                        key={i}
                        className="break-inside-avoid align-top [&>td]:pt-2"
                      >
                        <td className="leading-snug break-words">
                          {item.name}
                          <Details>{detailsOf(item)}</Details>
                          <Details>{sumOf(item)}</Details>
                        </td>
                        <td className="pl-4 text-right leading-snug">
                          {money(totals.amounts[i])}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3">{summary}</div>
              <div className={cn("mt-3 border-t pt-3", RULE)}>{payment}</div>
              {sign}
              {footer}
            </>
          )}
        </div>
      </div>
    </article>
  )
}

type Line = [name: string, value: number] | false

const lines = (...groups: Line[][]) =>
  groups.flat().filter((line) => line !== false)

function Seller({
  name,
  address,
  phone,
  pan,
  text,
  digits,
}: ReceiptParty & {
  text: (typeof TEXT)[NepaliLocale]
  digits: (value: string) => string
}) {
  return (
    <div className="min-w-0">
      <p className="text-xl leading-snug font-semibold text-balance">{name}</p>
      {address && <p>{address}</p>}
      {phone && (
        <p className={FAINT}>
          {text.phone}: {digits(phone)}
        </p>
      )}
      {pan && (
        <p className={FAINT}>
          {text.pan}: {digits(pan)}
        </p>
      )}
    </div>
  )
}

function Th({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={cn("py-2 pl-4 text-right font-normal first:pl-0", className)}
      {...props}
    />
  )
}

function Details({
  className,
  children,
}: {
  className?: string
  children: string
}) {
  return (
    children && (
      <span className={cn("block text-xs", FAINT, className)}>{children}</span>
    )
  )
}

function Sum({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className={FAINT}>{name}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function Pairs({ children }: { children: React.ReactNode }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] content-start gap-x-4 gap-y-1">
      {children}
    </dl>
  )
}

function Pair({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <>
      <dt className={FAINT}>{name}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </>
  )
}
