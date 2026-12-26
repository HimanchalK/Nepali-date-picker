import { DocsPage, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/forms")

const plainForm = `<form action="/leave">
  <NepaliDatePicker name="date" required />
  <NepaliDateRangePicker name="leave" />
  <button>Send</button>
</form>

// date=2024-04-27&leave-from=2024-04-28&leave-to=2024-04-30`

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

const defaults = `<NepaliPhoneInput
  value={field.value}
  onValueChange={(phone) => field.onChange(phone ?? null)}
/>`

const api = `import { format } from "date-fns"

format(date, "yyyy-MM-dd")       // "2024-04-13", AD
formatBSDate(date, "yyyy-MM-dd") // "2081-01-01", BS`

export default function Page() {
  return (
    <DocsPage
      href="/docs/forms"
      sections={[
        {
          title: "Plain form",
          content: (
            <>
<Text>Give a field a <code>name</code> and the form receives its value. Dates are sent as AD. With <code>required</code>, the browser won&apos;t submit without one.</Text>
<CodeBlock code={plainForm} />
<Text>Resetting the form returns each field to its <code>defaultValue</code>. If you control a field with <code>value</code>, reset your own state.</Text>
            </>
          ),
        },
        {
          title: "React Hook Form",
          content: (
            <>
<Text>The value is a <code>Date</code>, so a schema like <code>z.date()</code> works as usual.</Text>
<CodeBlock code={form} />
            </>
          ),
        },
        {
          title: "Default values",
          content: (
            <>
<Text>An empty field gives <code>undefined</code>, which React Hook Form replaces with the default value, so a field with one could never be emptied. Store <code>null</code> instead. Every field takes it as empty, and in Zod it is <code>.nullable()</code>.</Text>
<CodeBlock code={defaults} />
            </>
          ),
        },
        {
          title: "Sending dates to a server",
          content: (
            <>
<Text>A picked date is midnight in the user&apos;s time zone. <code>toISOString()</code> converts to UTC, which in Nepal gives the previous day. Send the calendar day instead.</Text>
<CodeBlock code={api} />
            </>
          ),
        },
      ]}
    />
  )
}
