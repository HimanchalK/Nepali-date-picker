import { InputDemo } from "@/components/docs/demos/date-input"
import { DocsPage, Example, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"
import Link from "next/link"

export const metadata = docsMetadata("/docs/components/date-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/date-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Text>Type only the digits, <code>20810115</code>, and the dashes are added: <code>2081-01-15</code>. English and Nepali digits both work. Or press the down arrow to open the calendar.</Text>
<Example code={`import { NepaliDateInput } from "@/components/ui/nepali-date-input"

<Field>
  <FieldLabel htmlFor="joined">Joining date</FieldLabel>
  <NepaliDateInput id="joined" />
</Field>`}>
<InputDemo />
</Example>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-date-input" />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Same as the <Link href="/docs/components/date-picker#props">date picker</Link>, without <code>dateFormat</code>.</Text>
            </>
          ),
        },
        {
          title: "Dates that can’t be read",
          content: (
            <>
<Text>Text that is not a valid, enabled date stays in the field when it loses focus, marked <code>aria-invalid</code>, and the value becomes undefined. A form receives the AD date, not the text.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
