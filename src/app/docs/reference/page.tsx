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

const fiscal = `import {
  formatFiscalPeriod,
  formatFiscalYear,
  getFiscalDate,
  getFiscalPeriod,
} from "@/lib/nepali-fiscal-year"

getFiscalDate(new Date(2026, 11, 24)) // { year: 2083, quarter: 2, month: 6 }

getFiscalPeriod("year", 2083)       // { from: 17 July 2026, to: 16 July 2027 }
getFiscalPeriod("quarter", 2083, 1) // Shrawan to Aswin 2083
getFiscalPeriod("month", 2083, 12)  // Asar 2084

formatFiscalYear(2083)     // "2083/84"
formatFiscalPeriod(period) // "FY 2083/84", "Q1 2083/84" or "Shrawan 2083"`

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
            [
              "name",
              "string",
              'Sends the AD date in a form, as "2024-04-27". A range sends name-from and name-to.',
            ],
            [
              "required",
              "boolean",
              'Stops a form from submitting without a date, and removes the "Clear" button.',
            ],
          ]}
        />
      </Section>

      <Section title="NepaliDateInput">
        <Text>
          Same props as <code>NepaliDatePicker</code> without{" "}
          <code>dateFormat</code>. Text that is not a valid, enabled date stays
          in the field when it loses focus, marked <code>aria-invalid</code>,
          and the value becomes undefined. A form receives the AD date, not the
          text.
        </Text>
      </Section>

      <Section title="NepaliFiscalYearPicker">
        <Text>
          Takes <code>value</code>, <code>defaultValue</code>,{" "}
          <code>onValueChange</code>, <code>name</code>, <code>required</code>,{" "}
          <code>locale</code>, <code>placeholder</code>, <code>className</code>{" "}
          and <code>id</code> like the range picker, and these:
        </Text>
        <PropsTable
          rows={[
            [
              "smallest",
              '"year" | "quarter" | "month"',
              'Smallest period on offer. Defaults to "month".',
            ],
            [
              "disabled",
              "boolean | (period) => boolean",
              "Disables the picker, or single periods.",
            ],
          ]}
        />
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

      <Section title="Fiscal year functions">
        <Text>
          A fiscal year is identified by the year it starts in, and quarters and
          months count from 1 (Shrawan). <code>to</code> is midnight at the
          start of the last day, so include that whole day in a query.
        </Text>
        <CodeBlock code={fiscal} />
      </Section>
    </DocsPage>
  )
}
