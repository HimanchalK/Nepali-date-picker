"use client"

import * as React from "react"
import { PrinterIcon, RotateCcwIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { useLanguage } from "@/lib/language"
import type { Sample } from "@/lib/samples"
import { printReceipt } from "@/registry/nepali/lib/nepali-receipt-print"
import { NepaliReceipt } from "@/registry/nepali/ui/nepali-receipt"

const seller = (say: (sample: Sample) => string) => ({
  name: say("Shree Ganesh Stores"),
  address: say("Suryabinayak, Bhaktapur"),
  phone: "01-6610000",
  pan: "300000000",
})

function PrintButton({ paper }: { paper?: string }) {
  const { say } = useLanguage()
  return (
    <button
      type="button"
      onClick={(event) =>
        printReceipt(
          event.currentTarget
            .closest("[data-receipt-demo]")!
            .querySelector("[data-slot=nepali-receipt]"),
          paper
        )
      }
      className={buttonVariants({ variant: "outline" })}
    >
      <PrinterIcon aria-hidden />
      {say("Print")}
    </button>
  )
}

export function ReceiptDemo() {
  const { locale, say } = useLanguage()
  const [played, setPlayed] = React.useState(0)
  return (
    <div data-receipt-demo className="flex w-full flex-col items-center gap-5">
      <div className="flex gap-2">
        <PrintButton />
        <button
          type="button"
          onClick={() => setPlayed(played + 1)}
          className={buttonVariants({ variant: "outline" })}
        >
          <RotateCcwIcon aria-hidden />
          {say("Play Again")}
        </button>
      </div>
      <NepaliReceipt
        key={played}
        animated
        locale={locale}
        seller={seller(say)}
        number={1024}
        date="2026-12-26"
        customer={say("Sita Shrestha")}
        items={[
          { name: say("Basmati rice"), rate: 1850, quantity: 2, unit: say("sacks"), exempt: true },
          { name: say("Bath soap"), rate: 65, quantity: 4, unit: say("pcs") },
          { name: say("Pressure cooker"), detail: say("5 litres"), rate: 2400 },
        ]}
        discount="5%"
        vatPercent={13}
        paidBy={say("Cash")}
        received={7000}
        note={say("Thank you, come again.")}
      />
    </div>
  )
}

export function TaxInvoiceDemo() {
  const { locale, say } = useLanguage()
  return (
    <div data-receipt-demo className="flex w-full flex-col items-center gap-5">
      <PrintButton paper="A4" />
      <NepaliReceipt
        layout="sheet"
        title={say("Tax Invoice")}
        locale={locale}
        seller={{ ...seller(say), name: say("Himal Electronics"), address: say("New Road, Kathmandu") }}
        number={say("083/84-512")}
        date="2026-12-25"
        issueDate="2026-12-26"
        customer={{
          name: say("Sagarmatha Secondary School"),
          address: say("Birtamod-5, Jhapa"),
          pan: "300000001",
        }}
        items={[
          { name: say("Laptop"), detail: say("14 inch, 16 GB"), hsCode: "8471", rate: 98000, quantity: 5, unit: say("pcs") },
          { name: say("Projector"), detail: say("3600 lumens"), hsCode: "8528", rate: 62500, quantity: 2, unit: say("pcs") },
          { name: say("Setup and training"), rate: 15000 },
        ]}
        discount={10000}
        vatPercent={13}
        paidBy={say("Cheque")}
        signature
      />
    </div>
  )
}

export function VatIncludedDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliReceipt
      locale={locale}
      seller={{ name: say("Himal Café"), address: say("Lakeside, Pokhara"), pan: "300000000" }}
      number={88}
      date="2026-12-26"
      items={[
        { name: say("Chicken momo"), rate: 250, quantity: 2 },
        { name: say("Milk tea"), rate: 60, quantity: 3 },
      ]}
      vatPercent={13}
      ratesIncludeVat
      paidBy="eSewa"
      copy={1}
    />
  )
}
