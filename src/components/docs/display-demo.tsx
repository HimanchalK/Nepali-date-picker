"use client"

import * as React from "react"

import { NepaliAmount, NepaliDate } from "@/registry/nepali/ui/nepali-display"
import { NepaliRelativeTime } from "@/registry/nepali/ui/nepali-relative-time"

const HOUR = 3_600_000
const FEES = [
  { id: 1, name: "सीता श्रेष्ठ", due: "2026-12-14", paid: 2 * HOUR, amount: 12500 },
  { id: 2, name: "राम बहादुर थापा", due: "2026-12-14", paid: 74 * HOUR, amount: 125000.5 },
  { id: 3, name: "पूजा पौडेल", due: "2027-01-14", paid: null, amount: 1234567 },
]

const TEXT = {
  en: { caption: "Fees paid this month", name: "Student", due: "Due", paid: "Paid", amount: "Amount (Rs.)", total: "Total" },
  ne: { caption: "यस महिना तिरिएको शुल्क", name: "विद्यार्थी", due: "तिर्ने मिति", paid: "तिरेको", amount: "रकम (रु.)", total: "जम्मा" },
}

let opened = 0

/** When the page was opened, which is only known in the browser. */
const useOpened = () =>
  React.useSyncExternalStore(
    () => () => {},
    () => (opened ||= Date.now()),
    () => null
  )

export function DisplayDemo({ locale = "ne" }: { locale?: "en" | "ne" }) {
  const opened = useOpened()
  const text = TEXT[locale]
  return (
    <div
      role="region"
      aria-label={text.caption}
      tabIndex={0}
      className="w-full overflow-x-auto rounded-lg border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <table lang={locale} className="w-full text-[0.9375rem] whitespace-nowrap [&_td]:px-4 [&_td]:py-2.5 [&_th]:px-4 [&_th]:py-2.5 [&_th]:font-medium">
        <thead className="border-b bg-code text-left">
          <tr>
            <th scope="col">{text.name}</th>
            <th scope="col">{text.due}</th>
            <th scope="col">{text.paid}</th>
            <th scope="col" className="text-right">{text.amount}</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {FEES.map(({ id, name, due, paid, amount }) => (
            <tr key={id}>
              <td>{name}</td>
              <td><NepaliDate value={due} locale={locale} /></td>
              <td><NepaliRelativeTime value={paid && opened && opened - paid} locale={locale} /></td>
              <td className="text-right"><NepaliAmount value={amount} locale={locale} sign={false} paisa /></td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t font-medium">
          <tr>
            <td colSpan={3}>{text.total}</td>
            <td className="text-right"><NepaliAmount value={1372067.5} locale={locale} compact /></td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
