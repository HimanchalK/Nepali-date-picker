import type { Metadata } from "next"

import { CodeBlock } from "@/components/docs/code-block"
import {
  AddressDemo,
  AmountDemo,
  CalendarDemo,
  DateOfBirthDemo,
  DatePickerDemo,
  DistrictDemo,
  FiscalYearDemo,
  FiscalYearOnlyDemo,
  InputDemo,
  LimitsDemo,
  NepaliAmountDemo,
  NepaliDemo,
  PhoneDemo,
  RangeDemo,
  TimeDemo,
} from "@/components/docs/demos"
import { DocsPage, Example, Section, Text } from "@/components/docs/page"

export const metadata: Metadata = {
  title: "Examples",
  description:
    "Working Nepali date, fiscal year, address, rupee and phone inputs for React and shadcn/ui, with the code behind each one.",
}

const form = `<Controller
  name="joinedOn"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>Joined on</FieldLabel>
      <NepaliDatePicker
        id={field.name}
        value={field.value}
        onValueChange={field.onChange}
        aria-invalid={fieldState.invalid}
      />
      {fieldState.error && <FieldError errors={[fieldState.error]} />}
    </Field>
  )}
/>`

const plainForm = `<form action="/leave">
  <NepaliDatePicker name="date" required />
  <NepaliDateRangePicker name="leave" />
  <button>Send</button>
</form>

// date=2024-04-27&leave-from=2024-04-28&leave-to=2024-04-30`

const api = `import { format } from "date-fns"

format(date, "yyyy-MM-dd")       // "2024-04-13", AD
formatBSDate(date, "yyyy-MM-dd") // "2081-01-01", BS`

export default function UsagePage() {
  return (
    <DocsPage
      title="Examples"
      description="Working pickers with the code behind each one."
    >
      <Section title="Date picker">
        <Example
          code={`const [date, setDate] = React.useState<Date>()

<NepaliDatePicker value={date} onValueChange={setDate} />`}
        >
          <DatePickerDemo />
        </Example>
      </Section>

      <Section title="Range">
        <Example
          code={`const [range, setRange] = React.useState<DateRange>()

<NepaliDateRangePicker value={range} onValueChange={setRange} />`}
        >
          <RangeDemo />
        </Example>
      </Section>

      <Section title="Fiscal year">
        <Text>
          Picks a Nepali fiscal year (Shrawan to Asar), or a quarter or month of
          one. The value is <code>{"{ from, to }"}</code>, the first and last
          day, so it also works with the range picker.
        </Text>
        <Example
          code={`import { NepaliFiscalYearPicker } from "@/components/ui/nepali-fiscal-year-picker"

const [period, setPeriod] = React.useState<FiscalPeriod>()

<NepaliFiscalYearPicker value={period} onValueChange={setPeriod} />`}
        >
          <FiscalYearDemo />
        </Example>
        <Text>
          For whole years only, set <code>smallest</code>.
        </Text>
        <Example
          code={`<NepaliFiscalYearPicker smallest="year" locale="ne" />`}
        >
          <FiscalYearOnlyDemo />
        </Example>
      </Section>

      <Section title="Address">
        <Text>
          Each choice narrows the next, down to the ward. The value holds ids,
          which stay the same in both languages.
        </Text>
        <Example
          code={`import { NepaliAddressPicker } from "@/components/ui/nepali-address-picker"

const [address, setAddress] = React.useState<NepaliAddress>({})

<NepaliAddressPicker value={address} onValueChange={setAddress} />

formatNepaliAddress(address) // "Pokhara Metropolitan City-6, Kaski, Gandaki Province"`}
        >
          <AddressDemo />
        </Example>
        <Text>
          Set <code>smallest</code> to stop at a province, district or
          municipality.
        </Text>
        <Example
          code={`<NepaliAddressPicker smallest="district" locale="ne" />`}
        >
          <DistrictDemo />
        </Example>
      </Section>

      <Section title="Amount">
        <Text>
          Groups digits in lakh and crore while you type, in either script. The
          value is an ordinary number, in rupees. Add <code>words</code> to
          write it out below the field.
        </Text>
        <Example
          code={`import { NepaliAmountInput } from "@/components/ui/nepali-amount-input"

const [amount, setAmount] = React.useState<number | undefined>(1250000)

<NepaliAmountInput value={amount} onValueChange={setAmount} words />`}
        >
          <AmountDemo />
        </Example>
        <Text>
          Set <code>paisa</code> to false for whole rupees only.
        </Text>
        <Example
          code={`<NepaliAmountInput locale="ne" defaultValue={45500} paisa={false} words />`}
        >
          <NepaliAmountDemo />
        </Example>
      </Section>

      <Section title="Phone">
        <Text>
          Takes a number any way people write it, with or without{" "}
          <code>+977</code>, and tidies it when the field loses focus. The value
          is always like <code>+9779841234567</code>. Set <code>landline</code>{" "}
          to accept landlines as well.
        </Text>
        <Example
          code={`import { NepaliPhoneInput } from "@/components/ui/nepali-phone-input"

const [phone, setPhone] = React.useState<string>()

<NepaliPhoneInput value={phone} onValueChange={setPhone} />`}
        >
          <PhoneDemo />
        </Example>
      </Section>

      <Section title="Date of birth">
        <Text>
          Use dropdowns to jump to a month and year. Pass <code>disabled</code>{" "}
          a function when it needs today&apos;s date:{" "}
          <code>{"{ after: new Date() }"}</code> reads the clock while the page
          is prerendered, which stops <code>next build</code> when{" "}
          <code>cacheComponents</code> is on, as in new Next.js projects.
        </Text>
        <Example
          code={`<Field>
  <FieldLabel htmlFor="date-of-birth">Date of birth</FieldLabel>
  <NepaliDatePicker
    id="date-of-birth"
    captionLayout="dropdown"
    disabled={(date) => date > new Date()}
  />
</Field>`}
        >
          <DateOfBirthDemo />
        </Example>
      </Section>

      <Section title="Input">
        <Text>
          Accepts typed dates such as <code>2081-01-15</code>, in English or
          Nepali digits. Press the down arrow to open the calendar.
        </Text>
        <Example
          code={`import { NepaliDateInput } from "@/components/ui/nepali-date-input"

<NepaliDateInput />`}
        >
          <InputDemo />
        </Example>
      </Section>

      <Section title="Nepali">
        <Example
          code={`<NepaliDatePicker locale="ne" captionLayout="dropdown" />`}
        >
          <NepaliDemo />
        </Example>
      </Section>

      <Section title="Limits">
        <Text>
          Any DayPicker matcher works with <code>disabled</code>. This one
          allows 2083 BS, except Saturdays.
        </Text>
        <Example
          code={`const start = convertBSToAD({ year: 2083, month: 0, day: 1 })!
const end = convertBSToAD({ year: 2083, month: 11, day: 30 })!

<NepaliDatePicker
  startMonth={start}
  endMonth={end}
  disabled={[{ before: start }, { after: end }, { dayOfWeek: [6] }]}
/>`}
        >
          <LimitsDemo />
        </Example>
      </Section>

      <Section title="Time">
        <Text>Pair the picker with a time input.</Text>
        <Example
          code={`<NepaliDatePicker />
<Input type="time" defaultValue="10:30" />`}
        >
          <TimeDemo />
        </Example>
      </Section>

      <Section title="Calendar">
        <Text>
          <code>NepaliCalendar</code> stays open on the page. Set{" "}
          <code>showGregorian</code> to false to hide the AD dates.
        </Text>
        <Example
          code={`<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  captionLayout="dropdown"
/>`}
        >
          <CalendarDemo />
        </Example>
      </Section>

      <Section title="Plain form">
        <Text>
          Give a picker a <code>name</code> and the form receives the AD date.
          With <code>required</code>, the browser won&apos;t submit without one.
        </Text>
        <CodeBlock code={plainForm} />
      </Section>

      <Section title="React Hook Form">
        <Text>
          The value is a <code>Date</code>, so a schema like{" "}
          <code>z.date()</code> works as usual.
        </Text>
        <CodeBlock code={form} />
      </Section>

      <Section title="Sending dates to a server">
        <Text>
          A picked date is midnight in the user&apos;s time zone.{" "}
          <code>toISOString()</code> converts to UTC, which in Nepal gives the
          previous day. Send the calendar day instead.
        </Text>
        <CodeBlock code={api} />
      </Section>

      <Section title="Today in Nepal">
        <Text>
          &quot;Today&quot; follows the visitor&apos;s clock. Set{" "}
          <code>timeZone</code> to always use Nepal&apos;s.
        </Text>
        <CodeBlock code={`<NepaliDatePicker timeZone="Asia/Kathmandu" />`} />
      </Section>
    </DocsPage>
  )
}
