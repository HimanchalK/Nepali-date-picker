import type { Metadata } from "next"

import { CodeBlock } from "@/components/docs/code-block"
import { DatePickerDemo } from "@/components/docs/demos"
import { DocsPage, Example, Section, Text } from "@/components/docs/page"
import { addCommand } from "@/lib/site"

export const metadata: Metadata = { title: "Introduction" }

const code = `const [date, setDate] = React.useState<Date>()

<NepaliDatePicker value={date} onValueChange={setDate} />`

export default function IntroductionPage() {
  return (
    <DocsPage
      title="Introduction"
      description="The shadcn/ui calendar and date picker, in Bikram Sambat."
      next={{ href: "/docs/installation", label: "Installation" }}
    >
      <Example code={code}>
        <DatePickerDemo />
      </Example>

      <Section title="How it works">
        <Text>
          This is not a lookalike. It renders the <code>Calendar</code> and{" "}
          <code>Popover</code> already in your project and only replaces the
          calendar maths, through React DayPicker&apos;s <code>dateLib</code>{" "}
          option. It therefore matches your shadcn style and theme, including
          any changes you have made to them, and keeps the same keyboard and
          screen reader support.
        </Text>
        <Text>
          Values are ordinary <code>Date</code> objects, so forms, validation
          and your API don&apos;t need to know about BS. Dates from 1975 to
          2100 BS (April 1918 to April 2044) are supported.
        </Text>
      </Section>

      <Section title="Quick start">
        <CodeBlock code={addCommand("nepali-date-picker")} />
      </Section>
    </DocsPage>
  )
}
