import { ReceiptDemo } from "@/components/docs/demos"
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
    { name: "बासमती चामल", rate: 1850, quantity: 2, unit: "बोरा" },
    { name: "चिनी", rate: 95, quantity: 1.5, unit: "केजी" },
    { name: "इलाम चिया", rate: 420 },
  ]}
  discount={62.5}
  vatPercent={13}
  paidBy="नगद"
  note="धन्यवाद, फेरि भेटौंला।"
/>`}>
<ReceiptDemo />
</Example>
<Text>It adds up the bill for you, in whole paisa, so that the lines always come to the total. It has no state, so it works in a server component too.</Text>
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
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliReceipt props" rows={[
            ["seller", "{ name, address?, phone?, pan? }", "Who gives the bill."],
            ["items", "{ name, rate, quantity?, unit? }[]", "What was bought. The rate is for one, in rupees."],
            ["date", "Date | string", "Shown in BS, with the AD date in small print."],
            ["number, customer, paidBy", "string", "Lines that are left out if you don’t give them."],
            ["discount", "number", "In rupees, taken off before VAT."],
            ["vatPercent", "number", "Such as 13. Without it there is no line for VAT."],
            ["note", "ReactNode", "The last line."],
            ["animated", "boolean", "Comes out of a printer when it appears. Not for people who asked for less motion."],
            ["locale", '"en" | "ne"', "Language of the bill. Defaults to English."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Print on paper",
          content: (
            <>
<Example code={`<div className="print:hidden">…the rest of the page…</div>

<NepaliReceipt {...bill} className="mx-auto" />

<button className="print:hidden" onClick={() => window.print()}>
  Print
</button>`}>
<p>Hide the rest of the page with <code>print:hidden</code>, and call <code>window.print()</code>.</p>
</Example>
            </>
          ),
        },
        {
          title: "Only the sums",
          content: (
            <>
<Example code={`import { getReceiptTotals } from "@/lib/nepali-receipt"

getReceiptTotals(items, { discount: 62.5, vatPercent: 13 })
// { amounts: [3700, 142.5, 420], subtotal: 4262.5, discount: 62.5,
//   taxable: 4200, vat: 546, total: 4746 }`}>
<p className="font-mono text-sm">4262.5 − 62.5 + 13% = 4746</p>
</Example>
<Text>This draws a bill. It does not make your software one that the Inland Revenue Department has approved for tax invoices.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
