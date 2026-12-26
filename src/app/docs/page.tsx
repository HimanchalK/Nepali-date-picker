import { DatePickerDemo } from "@/components/docs/demos"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { NAMESPACE_COMMAND } from "@/lib/site"
import { docsMetadata } from "@/lib/docs"
import Link from "next/link"

export const metadata = docsMetadata("/docs")

const ITEMS = (
  [
    ["date-picker", "Date picker", "nepali-date-picker", "Single and range pickers, and the calendar."],
    ["date-input", "Date input", "nepali-date-input", "Text field for typed dates, the pickers and the calendar."],
    ["calendar", "Calendar", "nepali-calendar", "Only the calendar."],
    ["fiscal-year-picker", "Fiscal year picker", "nepali-fiscal-year-picker", "Fiscal years, quarters and months, and functions for them."],
    ["address-picker", "Address picker", "nepali-address-picker", "Province, district, municipality and ward, and their names in both languages."],
    ["amount-input", "Amount input", "nepali-amount-input", "Rupee input, and functions for commas and amounts in words."],
    ["phone-input", "Phone input", "nepali-phone-input", "Mobile and landline numbers, and functions to read and format them."],
    ["text-input", "Text input", "nepali-text-input", "Romanized Nepali to Devanagari as you type, and functions for it."],
  ] as const
).map(([slug, title, item, contents]): [React.ReactNode, string, string] => [
  <Link key={slug} href={`/docs/components/${slug}`} className="rounded-sm font-sans text-[0.9375rem] underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring">{title}</Link>,
  item,
  contents,
]).concat([
  [
    <Link key="application-form" href="/docs/blocks/application-form" className="rounded-sm font-sans text-[0.9375rem] underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring">Application form</Link>,
    "nepali-application-form",
    "A whole form, with six of the fields in it.",
  ],
  [
    <Link key="date-functions" href="/docs/date-functions" className="rounded-sm font-sans text-[0.9375rem] underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring">Date functions</Link>,
    "nepali-date",
    "Only conversion, formatting and parsing. No React.",
  ],
])

export default function Page() {
  return (
    <DocsPage
      href="/docs"
      sections={[
        {
          title: "Install",
          content: (
            <>
<Text>No shadcn/ui yet? Run <code>npx shadcn@latest init</code> first. Then add a field:</Text>
<InstallCommand item="nepali-date-picker" />
<Text>This copies the source into your project, so you can change any of it. It also adds the shadcn components it uses, and one colour, <code>--saturday</code>. If the CLI offers to overwrite a component you have changed, answer no.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
<Example code={`"use client"

import * as React from "react"
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

export function Example() {
  const [date, setDate] = React.useState<Date>()
  return <NepaliDatePicker value={date} onValueChange={setDate} />
}`}>
<DatePickerDemo />
</Example>
<Text>The value is an ordinary <code>Date</code> at midnight, local time. Forms, validation and your API don&apos;t need to know about Bikram Sambat (BS). Dates from 1975 to 2100 BS (April 1918 to April 2044) are supported.</Text>
            </>
          ),
        },
        {
          title: "What you can install",
          content: (
            <>
<PropsTable label="Items and what is in them" headings={["Page", "Item", "Contents"]} rows={ITEMS} />
            </>
          ),
        },
        {
          title: "Language",
          content: (
            <>
<Text>Every field has a <code>locale</code> prop. <code>{'"en"'}</code> is the default. <code>{'"ne"'}</code> gives Nepali words and digits. The value your code gets is the same in both.</Text>
<CodeBlock code={`<NepaliDatePicker locale="ne" />`} />
            </>
          ),
        },
        {
          title: "Theme",
          content: (
            <>
<Text>The fields use your shadcn colours: <code>--primary</code> for the pen ring and ranges, <code>--muted</code> for today, and <code>--saturday</code> for the weekly holiday.</Text>
<CodeBlock lang="css" code={`:root {
  --primary: oklch(0.45 0.17 265);
  --saturday: oklch(0.55 0.21 20);
}`} />
            </>
          ),
        },
        {
          title: "Short name",
          content: (
            <>
<Text>Adding several? Set up the short name <code>@nepali</code> once:</Text>
<CodeBlock lang="bash" code={`${NAMESPACE_COMMAND}
npx shadcn@latest add @nepali/nepali-date-picker`} />
            </>
          ),
        },
      ]}
    />
  )
}
