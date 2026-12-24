import type { Metadata } from "next"

import { CodeBlock } from "@/components/docs/code-block"
import { DatePickerDemo } from "@/components/docs/demos"
import {
  DocsPage,
  Example,
  PropsTable,
  Section,
  Text,
} from "@/components/docs/page"
import { addCommand, NAMESPACE_COMMAND } from "@/lib/site"

export const metadata: Metadata = {
  title: "Get started",
  description:
    "Install Nepali date, fiscal year, address, rupee and phone inputs in a React project that uses shadcn/ui.",
}

const usage = `"use client"

import * as React from "react"
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

export function Example() {
  const [date, setDate] = React.useState<Date>()
  return <NepaliDatePicker value={date} onValueChange={setDate} />
}`

export default function GetStartedPage() {
  return (
    <DocsPage
      title="Get started"
      description="Date, address, amount and phone fields for Nepal, in any React project that uses shadcn/ui."
    >
      <Section title="Install">
        <Text>
          No shadcn/ui yet? Run <code>npx shadcn@latest init</code> first.
        </Text>
        <CodeBlock code={addCommand("nepali-date-picker")} />
        <Text>
          For the others, use a name from{" "}
          <a
            href="#what-you-can-install"
            className="underline underline-offset-4"
          >
            what you can install
          </a>{" "}
          in place of <code>nepali-date-picker</code>. Each command copies the
          source into your project and adds the shadcn components it uses. The
          date picker also adds one colour, <code>--saturday</code>, to your
          CSS. If the CLI offers to overwrite a component you have changed,
          answer no.
        </Text>
        <Text>
          Adding several? Set up the short name <code>@nepali</code> once:
        </Text>
        <CodeBlock
          code={`${NAMESPACE_COMMAND}
npx shadcn@latest add @nepali/nepali-date-picker`}
        />
      </Section>

      <Section title="Use">
        <Example code={usage}>
          <DatePickerDemo />
        </Example>
        <Text>
          The value is an ordinary <code>Date</code> at midnight, local time.
          Forms, validation and your API don&apos;t need to know about BS. Dates
          from 1975 to 2100 BS (April 1918 to April 2044) are supported.
        </Text>
      </Section>

      <Section title="Theme">
        <Text>
          The picker uses your shadcn colours: <code>--primary</code> for the
          pen ring and ranges, <code>--muted</code> for today, and{" "}
          <code>--saturday</code> for the weekly holiday.
        </Text>
      </Section>

      <Section title="What you can install">
        <PropsTable
          label="What you can install"
          headings={["Item", "Type", "Contents"]}
          rows={[
            [
              "nepali-date-picker",
              "ui",
              "Single and range pickers, and the calendar.",
            ],
            [
              "nepali-date-input",
              "ui",
              "Text field for typed dates, and everything above.",
            ],
            [
              "nepali-fiscal-year-picker",
              "ui",
              "Fiscal years, quarters and months, and functions for them.",
            ],
            [
              "nepali-address-picker",
              "ui",
              "Province, district, municipality and ward, and their names in English and Nepali.",
            ],
            [
              "nepali-amount-input",
              "ui",
              "Rupee input, and functions for lakh and crore formatting and amounts in words.",
            ],
            [
              "nepali-phone-input",
              "ui",
              "Mobile and landline numbers, and functions to read and format them.",
            ],
            ["nepali-calendar", "ui", "Only the calendar."],
            [
              "nepali-date",
              "lib",
              "Only conversion, formatting and parsing. No React.",
            ],
          ]}
        />
      </Section>
    </DocsPage>
  )
}
