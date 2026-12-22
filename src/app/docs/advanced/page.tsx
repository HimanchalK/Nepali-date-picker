import type { Metadata } from "next"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Section, Text } from "@/components/docs/page"

export const metadata: Metadata = { title: "Forms and time zones" }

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

const api = `import { format } from "date-fns"

format(date, "yyyy-MM-dd")       // "2024-04-13", AD
formatBSDate(date, "yyyy-MM-dd") // "2081-01-01", BS`

export default function AdvancedPage() {
  return (
    <DocsPage
      title="Forms and time zones"
      description="Notes for using the picker in a real application."
    >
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
