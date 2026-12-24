import type { Metadata } from "next"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, PropsTable, Section, Text } from "@/components/docs/page"

export const metadata: Metadata = {
  title: "Reference",
  description:
    "Props and functions of the Nepali date, fiscal year, address, rupee and phone inputs, and of the BS date conversion library.",
}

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

const addressCode = `import {
  DISTRICTS,
  MUNICIPALITIES,
  PROVINCES,
  formatNepaliAddress,
} from "@/lib/nepali-address"

const pokhara = MUNICIPALITIES.find(({ name }) => name.en === "Pokhara")
// { id, district, wards: 33, name: { en, ne }, fullName: { en, ne } }

formatNepaliAddress(address)       // "Pokhara Metropolitan City-6, Kaski, Gandaki Province"
formatNepaliAddress(address, "ne") // "पोखरा महानगरपालिका-६, कास्की, गण्डकी प्रदेश"`

const amountCode = `import { amountInWords, formatAmount, parseAmount } from "@/lib/nepali-amount"

formatAmount(1234567)      // "12,34,567"
formatAmount(1234.5, "ne") // "१,२३४.५०"
parseAmount("रु. १,२३४/-")  // 1234, or null if it is not an amount

amountInWords(150000)       // "One lakh fifty thousand rupees only"
amountInWords(150000, "ne") // "एक लाख पचास हजार रुपैयाँ मात्र"`

const phoneCode = `import { formatPhone, isMobilePhone, parsePhone } from "@/lib/nepali-phone"

parsePhone("984-1234567")                   // "+9779841234567", or null
parsePhone("01-4567890", { landline: true }) // "+97714567890"

formatPhone("+9779841234567")                          // "984-1234567"
formatPhone("+9779841234567", { international: true }) // "+977 984-1234567"
isMobilePhone("+97714567890")                          // false`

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
          label="NepaliDatePicker, NepaliDateRangePicker"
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
          label="NepaliFiscalYearPicker"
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

      <Section title="NepaliAddressPicker">
        <Text>
          The value is{" "}
          <code>{"{ province, district, municipality, ward }"}</code>, where any
          part can be missing. Rural municipalities count as municipalities.
        </Text>
        <PropsTable
          label="NepaliAddressPicker"
          rows={[
            [
              "value, defaultValue",
              "NepaliAddress",
              "Ids of the chosen places. Pass {} for no address.",
            ],
            [
              "onValueChange",
              "(value) => void",
              "Called on every choice, so the address is incomplete at first.",
            ],
            [
              "smallest",
              '"province" | "district" | "municipality" | "ward"',
              'The last field to show. Defaults to "ward".',
            ],
            [
              "name",
              "string",
              "Sends the ids in a form, as name-province, name-district, name-municipality and name-ward.",
            ],
            [
              "required",
              "boolean",
              "Stops a form from submitting until every field is filled.",
            ],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["disabled", "boolean", "Disables every field."],
          ]}
        />
      </Section>

      <Section title="NepaliAmountInput">
        <Text>
          Also takes <code>id</code>, <code>placeholder</code>,{" "}
          <code>disabled</code>, <code>required</code> and{" "}
          <code>className</code>. Negative amounts can&apos;t be typed.
        </Text>
        <PropsTable
          label="NepaliAmountInput"
          rows={[
            [
              "value, defaultValue",
              "number",
              "Amount in rupees. Pass undefined for no amount.",
            ],
            [
              "onValueChange",
              "(value | undefined) => void",
              "Called when the amount changes, and with undefined when emptied.",
            ],
            [
              "paisa",
              "boolean",
              "Accepts two decimals. Defaults to true.",
            ],
            [
              "words",
              "boolean",
              "Writes the amount in words below the field. Defaults to false.",
            ],
            ["locale", '"en" | "ne"', "Language of the digits and words."],
            [
              "name",
              "string",
              'Sends a plain number in a form, such as "123456.5".',
            ],
          ]}
        />
      </Section>

      <Section title="NepaliPhoneInput">
        <Text>
          Also takes <code>id</code>, <code>placeholder</code>,{" "}
          <code>disabled</code>, <code>required</code>, <code>locale</code> and{" "}
          <code>className</code>. Text that can&apos;t be read stays in the
          field when it loses focus, marked <code>aria-invalid</code>.
        </Text>
        <PropsTable
          label="NepaliPhoneInput"
          rows={[
            [
              "value, defaultValue",
              "string",
              'A number like "+9779841234567". Pass undefined for no number.',
            ],
            [
              "onValueChange",
              "(value | undefined) => void",
              "Called with undefined while the text is empty or incomplete.",
            ],
            ["name", "string", "Sends the value in a form, not the text."],
            [
              "landline",
              "boolean",
              "Accepts landlines too. Defaults to false.",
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
          label="NepaliCalendar"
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

      <Section title="Address functions">
        <Text>
          The lists hold all 7 provinces, 77 districts, 753 local levels and
          their 6,743 wards. They add about 16 KB to your bundle, compressed.
          Ids are safe to store.
        </Text>
        <CodeBlock code={addressCode} />
      </Section>

      <Section title="Amount functions">
        <Text>
          Amounts up to 99 kharab are supported. Larger ones, and negative ones
          in words, give an empty string.
        </Text>
        <CodeBlock code={amountCode} />
      </Section>

      <Section title="Phone functions">
        <Text>
          Any ten digits starting with 96, 97, 98 or 900 count as a mobile
          number, so new prefixes keep working. To know that a number is in
          use, send it a code.
        </Text>
        <CodeBlock code={phoneCode} />
      </Section>
    </DocsPage>
  )
}
