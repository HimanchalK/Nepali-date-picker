import type { Metadata } from "next"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, PropsTable, Section, Text } from "@/components/docs/page"

export const metadata: Metadata = { title: "Reference" }

const functions = `import {
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  parseBSDate,
} from "@/lib/nepali-date"

convertADToBS(new Date(2024, 3, 13))            // { year: 2081, month: 0, day: 1 }
convertBSToAD({ year: 2081, month: 0, day: 1 }) // Date for 13 April 2024

formatBSDate(date, "PPP")        // "Baishakh 1st, 2081"
formatBSDate(date, "yyyy-MM-dd") // "2081-01-01"
formatBSDate(date, "PPP", "ne")  // "२०८१ वैशाख १"

parseBSDate("2081-01-15") // Date for 27 April 2024
parseBSDate("2081-01-32") // null, Baishakh 2081 has 31 days`

export default function ApiPage() {
  return (
    <DocsPage
      title="Reference"
      description="Props and functions, for looking things up."
    >
      <Section title="NepaliDatePicker, NepaliDateRangePicker">
        <Text>
          All other props, such as <code>disabled</code>,{" "}
          <code>captionLayout</code> or <code>numberOfMonths</code>, go to the
          calendar. <code>{"disabled={true}"}</code> also disables the button.
        </Text>
        <PropsTable
          rows={[
            [
              "value",
              "Date | DateRange",
              "Controls the picker. Pass undefined for no date.",
            ],
            [
              "defaultValue",
              "Date | DateRange",
              "Initial value when not controlled.",
            ],
            [
              "onValueChange",
              "(value | undefined) => void",
              "Called on every change, and with undefined when cleared.",
            ],
            [
              "locale",
              '"en" | "ne"',
              "Language and digits. Defaults to English.",
            ],
            [
              "dateFormat",
              "string",
              'date-fns tokens for the button text, shown in BS. Defaults to "PPP" ("LLL dd, y" for ranges).',
            ],
            ["placeholder", "string", "Button text when there is no date."],
            ["className", "string", "Classes for the button."],
            ["id", "string", "Id of the button, for a label."],
          ]}
        />
      </Section>

      <Section title="NepaliDateInput">
        <Text>
          Same props as <code>NepaliDatePicker</code> without{" "}
          <code>dateFormat</code>, plus <code>name</code>. Text that is not a
          valid, enabled date stays in the field when it loses focus, marked{" "}
          <code>aria-invalid</code>, and the value becomes undefined.
        </Text>
      </Section>

      <Section title="NepaliCalendar">
        <Text>
          Takes the props of React DayPicker, such as <code>mode</code>,{" "}
          <code>selected</code>, <code>onSelect</code> and{" "}
          <code>classNames</code>, and these two:
        </Text>
        <PropsTable
          rows={[
            [
              "locale",
              '"en" | "ne"',
              "Language and digits. Defaults to English.",
            ],
            [
              "showGregorian",
              "boolean",
              "Shows AD dates in small print. Defaults to true. The pickers take it too.",
            ],
          ]}
        />
      </Section>

      <Section title="Functions">
        <Text>
          Months count from 0 (Baishakh), like <code>Date.getMonth()</code>.
          Conversions return null for dates that don&apos;t exist or are outside
          1975 to 2100 BS; <code>formatBSDate</code> returns an empty string.
        </Text>
        <CodeBlock code={functions} />
      </Section>
    </DocsPage>
  )
}
