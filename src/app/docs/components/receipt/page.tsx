import {
  ReceiptDemo,
  TaxInvoiceDemo,
  VatIncludedDemo,
} from "@/components/docs/demos/receipt"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/receipt")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/receipt"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliReceipt } from "@/components/ui/nepali-receipt"

<NepaliReceipt
  animated
  locale="ne"
  seller={{
    name: "श्री गणेश स्टोर्स",
    address: "सूर्यविनायक, भक्तपुर",
    phone: "01-6610000",
    pan: "300000000",
  }}
  number={1024}
  date="2026-12-26"
  customer="सीता श्रेष्ठ"
  items={[
    { name: "बासमती चामल", rate: 1850, quantity: 2, unit: "बोरा", exempt: true },
    { name: "नुहाउने साबुन", rate: 65, quantity: 4, unit: "थान" },
    { name: "प्रेसर कुकर", detail: "५ लिटर", rate: 2400 },
  ]}
  discount="5%"
  vatPercent={13}
  paidBy="नगद"
  received={7000}
  note="धन्यवाद, फेरि भेटौंला।"
/>`}>
<ReceiptDemo />
</Example>
<Text>Give it what was sold, and it adds up the bill in whole paisa, so the lines always come to the total. Rice has no VAT in Nepal, so it is marked <code>exempt</code>: the discount is shared out, and only the rest is taxed.</Text>
<Text>The paper is white in a dark theme too, as it will be when it is printed. It has no state, so it works in a server component.</Text>
<Text>Give <code>received</code> what was paid. More than the total, and the bill shows the change. Less, and it shows what is left to pay.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-receipt" />
            </>
          ),
        },
        {
          title: "Tax invoice",
          content: (
            <>
<Example code={`<NepaliReceipt
  layout="sheet"
  title="कर बीजक"
  locale="ne"
  seller={{
    name: "हिमाल इलेक्ट्रोनिक्स",
    address: "न्युरोड, काठमाडौँ",
    phone: "01-6610000",
    pan: "300000000",
  }}
  number="०८३/८४-५१२"
  date="2026-12-25"
  issueDate="2026-12-26"
  customer={{
    name: "सगरमाथा माध्यमिक विद्यालय",
    address: "बिर्तामोड-५, झापा",
    pan: "300000001",
  }}
  items={[
    {
      name: "ल्यापटप",
      detail: "१४ इन्च, १६ जीबी",
      hsCode: "8471",
      rate: 98000,
      quantity: 5,
      unit: "थान",
    },
    {
      name: "प्रोजेक्टर",
      detail: "३६०० लुमेन",
      hsCode: "8528",
      rate: 62500,
      quantity: 2,
      unit: "थान",
    },
    { name: "जडान र तालिम", rate: 15000 },
  ]}
  discount={10000}
  vatPercent={13}
  paidBy="चेक"
  signature
/>`}>
<TaxInvoiceDemo />
</Example>
<Text>The sheet has a place for everything in the form of a tax invoice (कर बीजक, अनुसूची ५) that the Inland Revenue Department published in 2081: both PAN numbers, the day of the sale and of the bill, HS codes, how it was paid and a signature. Imported goods need at least the first four digits of their HS code.</Text>
<Text>This draws a bill. It does not make your software one that the department has approved for tax invoices. Ask an accountant before you send one. The form and the rules are listed under <a href="/docs/sources#bills-and-tax">Sources</a>.</Text>
            </>
          ),
        },
        {
          title: "Rates with VAT in them",
          content: (
            <>
<Example code={`<NepaliReceipt
  seller={{ name: "Himal Café", address: "Lakeside, Pokhara", pan: "300000000" }}
  number={88}
  date="2026-12-26"
  items={[
    { name: "Chicken momo", rate: 250, quantity: 2 },
    { name: "Milk tea", rate: 60, quantity: 3 },
  ]}
  vatPercent={13}
  ratesIncludeVat
  paidBy="eSewa"
  copy={1}
/>`}>
<VatIncludedDemo />
</Example>
<Text>A price on a packet or a menu often has VAT in it already. With <code>ratesIncludeVat</code> nothing is added, and the bill tells how much of the total is VAT. <code>copy</code> marks a bill that is printed again.</Text>
            </>
          ),
        },
        {
          title: "Print on paper",
          content: (
            <>
<Example code={`import { printReceipt } from "@/lib/nepali-receipt-print"

const bill = React.useRef<HTMLElement>(null)

<NepaliReceipt ref={bill} {...props} />

<button onClick={() => printReceipt(bill.current)}>Print</button>

// Or choose the paper.
printReceipt(bill.current, "A5")
printReceipt(bill.current, "80mm 200mm")`}>
<p>Press Print above a bill on this page.</p>
</Example>
<Text>Only the bill is printed, not the page around it. The second value is the size of the paper. Without it, the printer decides.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliReceipt props" rows={[
            ["seller", "{ name, address?, phone?, pan? }", "Who gives the bill."],
            ["items", "ReceiptItem[]", "What was sold."],
            ["date", "Date | string", "Day of the sale. Shown in BS, with the AD date in small print."],
            ["issueDate", "Date | string", "Day the bill was made, if that was another day."],
            ["layout", '"roll" | "sheet"', "A roll of a till, or a sheet with a column for everything. Defaults to a roll."],
            ["title", "string", "What kind of bill it is, such as “Tax Invoice”."],
            ["number", "string | number", "Bill number."],
            ["customer", "string | { name, address?, phone?, pan? }", "Who gets the bill."],
            ["discount", 'number | "5%"', "In rupees, or a part of the bill. Taken off before VAT."],
            ["vatPercent", "number", "Such as 13. Without it there is no line for VAT."],
            ["ratesIncludeVat", "boolean", "The rates have VAT in them already."],
            ["paidBy", "string", "Such as “Cash” or “eSewa”."],
            ["received", "number", "What was paid, in rupees. The change, or what is left to pay, is worked out. 0 if nothing was paid yet."],
            ["copy", "number", "Which copy of the original this is."],
            ["signature", "boolean", "A line for the seller to sign on."],
            ["note", "ReactNode", "Below everything: a thank you, or a QR code."],
            ["animated", "boolean", "Comes out of a printer when it appears. Not for people who asked for less motion."],
            ["locale", '"en" | "ne"', "Language of the bill. Defaults to English."],
          ]}
        />
<PropsTable label="ReceiptItem" rows={[
            ["name", "string", "What it is."],
            ["rate", "number", "For one, in rupees."],
            ["quantity, unit", "number, string", "Such as 1.5 and “kg”. The quantity is 1 by default."],
            ["detail", "string", "Size, model or brand, under the name."],
            ["hsCode", "string", "Harmonized System code."],
            ["exempt", "boolean", "No VAT is charged on it."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Only the sums",
          content: (
            <>
<Example code={`import { getReceiptTotals } from "@/lib/nepali-receipt"

getReceiptTotals(
  [
    { name: "Rice", rate: 3000, exempt: true },
    { name: "Soap", rate: 1000 },
  ],
  { discount: "10%", vatPercent: 13 }
)
// { amounts: [3000, 1000], subtotal: 4000, discount: 400,
//   exempt: 2700, taxable: 900, vat: 117, total: 3717 }`}>
<p className="font-mono text-sm">2700 + 900 + 13% = 3717</p>
</Example>
            </>
          ),
        },
      ]}
    />
  )
}
