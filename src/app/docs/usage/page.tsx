import type { Metadata } from "next"

import {
  CalendarDemo,
  DateOfBirthDemo,
  DatePickerDemo,
  InputDemo,
  LimitsDemo,
  NepaliDemo,
  RangeDemo,
  TimeDemo,
} from "@/components/docs/demos"
import { DocsPage, Example, Section, Text } from "@/components/docs/page"

export const metadata: Metadata = { title: "Usage" }

export default function UsagePage() {
  return (
    <DocsPage
      title="Usage"
      description="The examples from the shadcn/ui date picker docs, in BS."
      next={{ href: "/docs/api", label: "API reference" }}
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

      <Section title="Date of birth">
        <Text>Use dropdowns to jump to a month and year.</Text>
        <Example
          code={`<Field>
  <FieldLabel htmlFor="date-of-birth">Date of birth</FieldLabel>
  <NepaliDatePicker
    id="date-of-birth"
    captionLayout="dropdown"
    disabled={{ after: new Date() }}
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
        <Text>As in shadcn/ui, pair the picker with a time input.</Text>
        <Example
          code={`<NepaliDatePicker />
<Input type="time" defaultValue="10:30" />`}
        >
          <TimeDemo />
        </Example>
      </Section>

      <Section title="Calendar">
        <Text>
          <code>NepaliCalendar</code> takes the same props as the shadcn/ui{" "}
          <code>Calendar</code>.
        </Text>
        <Example
          code={`<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  captionLayout="dropdown"
  className="rounded-md border shadow-sm"
/>`}
        >
          <CalendarDemo />
        </Example>
      </Section>
    </DocsPage>
  )
}
